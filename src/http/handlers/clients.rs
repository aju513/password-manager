use laravel::auth::{Authenticated, Authorizable};
use laravel::db::Json;
use laravel::http::UploadedFile;
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::storage;
use laravel::time::civil::Date;
use spatie_permission::{HasRoles, permission_to};

use crate::models::{Client, ClientStatus, PasswordConfig, User};

#[laravel::input]
#[validate(authenticated)]
pub struct ClientInput {
    #[validate(image, mimes("png", "jpg", "jpeg", "webp"), max_kilobytes(2048))]
    logo: Option<UploadedFile>,
    #[validate(required, max_length(255))]
    name: String,
    #[validate(required, max_length(255))]
    contact_person_name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
    #[validate(max_length(50))]
    phone: Option<String>,
    status: ClientStatus,
    #[validate(exists(User::id))]
    assigned_to: Option<u64>,
    #[validate(required)]
    onboarded_on: Date,
    #[validate(after_or_equal(onboarded_on))]
    launched_on: Option<Date>,
    #[validate(max_length(2000))]
    address: Option<String>,
    #[validate(max_length(10000))]
    notes: Option<String>,
    #[serde(default)]
    #[validate(max_items(5), distinct)]
    password_configs: Vec<PasswordConfig>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(permission_to("clients.view"), ()).await?;
    let clients = Client::query()
        .filter(Client::deleted_at.is_null())
        .order_by(Client::id.desc())
        .get()
        .await?;
    let can_create = user.check_permission_to("clients.create").await?;
    let can_update = user.check_permission_to("clients.update").await?;
    Ok(inertia::render(
        "admin/clients/Index",
        props! { userName => &user.name, clients, canCreate => can_create, canUpdate => can_update },
    ))
}

pub async fn create(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(permission_to("clients.create"), ()).await?;
    form_page(&user, None).await
}

pub async fn show(user: Authenticated<User>, client: Client) -> laravel::Result<Page> {
    user.authorize(permission_to("clients.view"), ()).await?;
    if client.deleted_at.is_some() {
        return Err(laravel::abort(404));
    }
    let assigned_employee = match client.assigned_to {
        Some(id) => User::find(id).await?.map(|employee| employee.name),
        None => None,
    };
    let can_update = user.check_permission_to("clients.update").await?;
    Ok(inertia::render(
        "admin/clients/Show",
        props! {
            userName => &user.name, client, assignedEmployee => assigned_employee,
            canUpdate => can_update, passwordConfigOptions => PasswordConfig::options(),
        },
    ))
}

pub async fn edit(user: Authenticated<User>, client: Client) -> laravel::Result<Page> {
    user.authorize(permission_to("clients.update"), ()).await?;
    if client.deleted_at.is_some() {
        return Err(laravel::abort(404));
    }
    form_page(&user, Some(client)).await
}

async fn form_page(user: &User, client: Option<Client>) -> laravel::Result<Page> {
    let employees = User::query()
        .order_by(User::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|employee| serde_json::json!({ "id": employee.id, "name": employee.name }))
        .collect::<Vec<_>>();
    Ok(inertia::render(
        "admin/clients/Form",
        props! { userName => &user.name, client, employees, passwordConfigOptions => PasswordConfig::options() },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<ClientInput>) -> laravel::Result<Redirect> {
    user.authorize(permission_to("clients.create"), ()).await?;
    let logo_path = match &form.logo {
        Some(file) => Some(file.store("clients/logos").disk("public").await?),
        None => None,
    };
    let result = create!(Client {
        logo_path: logo_path.clone(),
        name: form.name,
        contact_person_name: form.contact_person_name,
        email: form.email,
        phone: form.phone,
        status: form.status,
        assigned_to: form.assigned_to,
        onboarded_on: form.onboarded_on,
        launched_on: form.launched_on,
        address: form.address,
        notes: form.notes,
        password_configs: Json(form.password_configs),
    })
    .await;
    if let Err(error) = result {
        if let Some(path) = logo_path {
            discard_logo(&path).await;
        }
        return Err(error);
    }
    Ok(redirect!(index).with("status", "Client created successfully."))
}

pub async fn update(
    user: Authenticated<User>,
    mut client: Client,
    Valid(form): Valid<ClientInput>,
) -> laravel::Result<Redirect> {
    user.authorize(permission_to("clients.update"), ()).await?;
    if client.deleted_at.is_some() {
        return Err(laravel::abort(404));
    }
    let previous_logo = client.logo_path.clone();
    let new_logo = match &form.logo {
        Some(file) => Some(file.store("clients/logos").disk("public").await?),
        None => None,
    };
    let logo_path = new_logo.clone().or_else(|| previous_logo.clone());
    let result = update!(client {
        logo_path,
        name: form.name,
        contact_person_name: form.contact_person_name,
        email: form.email,
        phone: form.phone,
        status: form.status,
        assigned_to: form.assigned_to,
        onboarded_on: form.onboarded_on,
        launched_on: form.launched_on,
        address: form.address,
        notes: form.notes,
        password_configs: Json(form.password_configs),
    })
    .await;
    if let Err(error) = result {
        if let Some(path) = new_logo {
            discard_logo(&path).await;
        }
        return Err(error);
    }
    if new_logo.is_some() {
        if let Some(path) = previous_logo {
            discard_logo(&path).await;
        }
    }
    Ok(redirect!(index).with("status", "Client updated successfully."))
}

async fn discard_logo(path: &str) {
    if let Err(error) = async { storage::disk("public")?.delete(path).await }.await {
        tracing::warn!(%error, "Could not remove unused client logo");
    }
}
