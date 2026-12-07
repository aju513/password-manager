use laravel::auth::{Authenticated, Authorizable};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::validation::invalid;
use serde_json::json;
use spatie_permission::{HasRoles, permission_to};

use crate::models::{Client, Credential, PasswordConfig, PasswordManager, User};

#[laravel::input]
#[validate(authenticated)]
pub struct PasswordManagerInput {
    #[validate(required, exists(Client::id))]
    client_id: u64,
    #[validate(required, min_items(1), max_items(5))]
    entries: Vec<CredentialInput>,
}

#[laravel::input]
pub struct CredentialInput {
    config: PasswordConfig,
    #[validate(url, max_length(2048))]
    url: Option<String>,
    #[validate(required, max_length(255))]
    username: String,
    #[validate(max_length(4096))]
    password: Option<String>,
    #[validate(max_length(5000))]
    notes: Option<String>,
}

pub async fn index(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(permission_to("passwords.view"), ()).await?;
    let clients = Client::query().filter(Client::deleted_at.is_null()).get().await?;
    let managers = PasswordManager::query()
        .order_by(PasswordManager::id.desc())
        .get()
        .await?;
    let records = managers.iter().filter_map(|manager| {
        let client = clients.iter().find(|client| client.id == manager.client_id)?;
        Some(json!({ "id": manager.id, "clientName": client.name, "logo_path": client.logo_path, "serviceCount": manager.credentials.iter().filter(|entry| client.password_configs.contains(&entry.config)).count(), "updated_at": manager.updated_at }))
    }).collect::<Vec<_>>();
    Ok(inertia::render(
        "admin/password-managers/Index",
        props! {
            userName => &user.name, records,
            canCreate => user.check_permission_to("passwords.create").await?,
            canUpdate => user.check_permission_to("passwords.update").await?,
        },
    ))
}

pub async fn create(user: Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(permission_to("passwords.create"), ()).await?;
    form_page(&user, None).await
}

pub async fn edit(user: Authenticated<User>, password_manager: PasswordManager) -> laravel::Result<Page> {
    user.authorize(permission_to("passwords.update"), ()).await?;
    form_page(&user, Some(password_manager)).await
}

async fn form_page(user: &User, manager: Option<PasswordManager>) -> laravel::Result<Page> {
    let active = match &manager {
        Some(manager) => Some(active_client(manager.client_id).await?),
        None => None,
    };
    let clients = Client::query()
        .filter(Client::deleted_at.is_null())
        .order_by(Client::name.asc())
        .get()
        .await?
        .into_iter()
        .map(|client| json!({"id": client.id, "name": client.name, "password_configs": client.password_configs}))
        .collect::<Vec<_>>();
    let record = manager.as_ref().map(|manager| json!({ "id": manager.id, "client_id": manager.client_id, "entries": manager.credentials.iter().filter(|entry| active.as_ref().is_some_and(|client| client.password_configs.contains(&entry.config))).map(Credential::details).collect::<Vec<_>>() }));
    Ok(inertia::render(
        "admin/password-managers/Form",
        props! {
            userName => &user.name, clients, record, configOptions => PasswordConfig::options(),
        },
    ))
}

pub async fn show(user: Authenticated<User>, password_manager: PasswordManager) -> laravel::Result<Page> {
    user.authorize(permission_to("passwords.view"), ()).await?;
    let client = active_client(password_manager.client_id).await?;
    let entries = password_manager
        .credentials
        .iter()
        .filter(|entry| client.password_configs.contains(&entry.config))
        .map(Credential::details)
        .collect::<Vec<_>>();
    Ok(inertia::render(
        "admin/password-managers/Show",
        props! {
            userName => &user.name, record => json!({"id": password_manager.id, "clientName": client.name, "logo_path": client.logo_path, "entries": entries}),
            configOptions => PasswordConfig::options(), canUpdate => user.check_permission_to("passwords.update").await?,
        },
    ))
}

pub async fn store(user: Authenticated<User>, Valid(form): Valid<PasswordManagerInput>) -> laravel::Result<Redirect> {
    user.authorize(permission_to("passwords.create"), ()).await?;
    let client = active_client(form.client_id).await?;
    if PasswordManager::query()
        .filter(PasswordManager::client_id.eq(client.id))
        .exists()
        .await?
    {
        invalid!(client_id => "This client already has a password record. Edit the existing record instead.");
    }
    let credentials = validated_credentials(&client, form.entries, &[])?;
    create!(PasswordManager {
        client_id: client.id,
        credentials
    })
    .await?;
    Ok(redirect!(index).with("status", "Password record created successfully."))
}

pub async fn update(
    user: Authenticated<User>,
    mut password_manager: PasswordManager,
    Valid(form): Valid<PasswordManagerInput>,
) -> laravel::Result<Redirect> {
    user.authorize(permission_to("passwords.update"), ()).await?;
    if form.client_id != password_manager.client_id {
        invalid!(client_id => "The client cannot be changed for an existing password record.");
    }
    let client = active_client(form.client_id).await?;
    let credentials = validated_credentials(&client, form.entries, &password_manager.credentials)?;
    update!(password_manager { credentials }).await?;
    Ok(redirect!(index).with("status", "Password record updated successfully."))
}

pub(super) async fn active_client(id: u64) -> laravel::Result<Client> {
    let client = Client::find_or_fail(id).await?;
    if client.deleted_at.is_some() {
        return Err(laravel::abort(404));
    }
    Ok(client)
}

fn validated_credentials(
    client: &Client,
    entries: Vec<CredentialInput>,
    previous: &[Credential],
) -> laravel::Result<Vec<Credential>> {
    let allowed = &client.password_configs.0;
    if allowed.is_empty() {
        invalid!(client_id => "Select password configurations on the client before adding passwords.");
    }
    let mut updated = Vec::new();
    for (index, entry) in entries.into_iter().enumerate() {
        if !allowed.contains(&entry.config) {
            invalid!(format!("entries.{index}.config") => "This service is not enabled for the selected client.");
        }
        if updated.iter().any(|saved: &Credential| saved.config == entry.config) {
            invalid!(format!("entries.{index}.config") => "Each service can only be entered once.");
        }
        if let Some(url) = &entry.url {
            if !url.starts_with("https://") && !url.starts_with("http://") {
                invalid!(format!("entries.{index}.url") => "Use an HTTP or HTTPS address.");
            }
        }
        let password = entry.password.or_else(|| {
            previous
                .iter()
                .find(|saved| saved.config == entry.config)
                .map(|saved| saved.password.clone())
        });
        let Some(password) = password.filter(|password| !password.is_empty()) else {
            invalid!(format!("entries.{index}.password") => "Enter a password for this service.");
        };
        updated.push(Credential {
            config: entry.config,
            url: entry.url,
            username: entry.username,
            password,
            notes: entry.notes,
        });
    }
    if updated.len() != allowed.len() {
        invalid!(entries => "Enter credentials for each service selected on the client.");
    }
    updated.extend(
        previous
            .iter()
            .filter(|entry| !allowed.contains(&entry.config))
            .cloned(),
    );
    Ok(updated)
}
