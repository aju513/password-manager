use app::{
    models::{Client, PasswordConfig, User},
    seeders,
};
use laravel::testing::prelude::*;
use laravel::{http::client::Attachment, storage};
use spatie_permission::HasRoles;

async fn employee(permissions: &[&str]) -> laravel::Result<User> {
    seeders::permissions().await?;
    let user = User::factory().create().await?;
    for permission in permissions {
        user.give_permission_to(*permission).await?;
    }
    Ok(user)
}

fn client_data() -> serde_json::Value {
    json!({ "name": "Example Company", "contact_person_name": "Jane Doe", "email": "CONTACT@EXAMPLE.COM", "phone": "+977 9800000000", "status": "active", "onboarded_on": "2026-12-01", "launched_on": "2026-12-05", "password_configs": ["cpanel", "gmail", "imagine_admin"], "address": "Kathmandu", "notes": "Primary client" })
}

#[laravel::test]
async fn guests_cannot_access_clients(app: Application) {
    app.get("/admin/clients").await.assert_redirect_to("/login");
    app.get("/admin/clients/create").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn client_permissions_are_required(app: Application) -> laravel::Result<()> {
    let user = employee(&[]).await?;
    app.get("/admin/clients").acting_as(&user).await.assert_forbidden();
    app.get("/admin/clients/create")
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.post("/admin/clients")
        .acting_as(&user)
        .json(client_data())
        .await
        .assert_forbidden();
    app.assert_database_count("clients", 0).await;
    Ok(())
}

#[laravel::test]
async fn employees_can_create_clients_with_multiple_configs(app: Application) -> laravel::Result<()> {
    let user = employee(&["clients.create", "clients.view"]).await?;
    app.get("/admin/clients/create")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/clients/Form")
        .has("passwordConfigOptions");
    let mut data = client_data();
    data["assigned_to"] = json!(user.id);
    app.post("/admin/clients")
        .acting_as(&user)
        .json(data)
        .await
        .assert_redirect_to("/admin/clients");
    let client = Client::query().first().await?.unwrap();
    assert_eq!(
        client.password_configs.0,
        vec![
            PasswordConfig::Cpanel,
            PasswordConfig::Gmail,
            PasswordConfig::ImagineAdmin
        ]
    );
    assert_eq!(client.email, "contact@example.com");
    assert_eq!(client.assigned_to, Some(user.id));
    app.get("/admin/clients")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/clients/Index")
        .has("clients");
    Ok(())
}

#[laravel::test]
async fn client_form_arrays_are_saved_and_can_be_cleared(app: Application) -> laravel::Result<()> {
    let user = employee(&["clients.create", "clients.update"]).await?;
    app.post("/admin/clients")
        .acting_as(&user)
        .form([
            ("name", "Form client"),
            ("contact_person_name", "Jane"),
            ("email", "jane@example.com"),
            ("status", "active"),
            ("onboarded_on", "2026-12-01"),
            ("password_configs[]", "mailchimp"),
            ("password_configs[]", "stripe"),
        ])
        .await
        .assert_redirect_to("/admin/clients");
    let client = Client::query().first().await?.unwrap();
    assert_eq!(
        client.password_configs.0,
        vec![PasswordConfig::Mailchimp, PasswordConfig::Stripe]
    );
    app.get(format!("/admin/clients/{}/edit", client.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/clients/Form")
        .has("client");
    app.put(format!("/admin/clients/{}", client.id))
        .acting_as(&user)
        .form([
            ("name", "Updated client"),
            ("contact_person_name", "Jane"),
            ("email", "jane@example.com"),
            ("status", "on_hold"),
            ("onboarded_on", "2026-12-01"),
        ])
        .await
        .assert_redirect_to("/admin/clients");
    let updated = Client::find(client.id).await?.unwrap();
    assert!(updated.password_configs.0.is_empty());
    assert_eq!(updated.name, "Updated client");
    assert!(updated.launched_on.is_none());
    Ok(())
}

#[laravel::test]
async fn client_input_rejects_invalid_configs_and_dates(app: Application) -> laravel::Result<()> {
    let user = employee(&["clients.create"]).await?;
    let mut data = client_data();
    data["password_configs"] = json!(["unknown"]);
    app.post("/admin/clients")
        .acting_as(&user)
        .json(data)
        .await
        .assert_invalid(&["password_configs.0"]);
    let mut data = client_data();
    data["password_configs"] = json!(["gmail", "gmail"]);
    app.post("/admin/clients")
        .acting_as(&user)
        .json(data)
        .await
        .assert_invalid(&["password_configs"]);
    let mut data = client_data();
    data["launched_on"] = json!("2026-11-30");
    data["email"] = json!("invalid");
    data["assigned_to"] = json!(999999999);
    app.post("/admin/clients")
        .acting_as(&user)
        .json(data)
        .await
        .assert_invalid(&["launched_on", "email", "assigned_to"]);
    app.assert_database_count("clients", 0).await;
    Ok(())
}

#[laravel::test]
async fn view_only_employees_cannot_update_clients(app: Application) -> laravel::Result<()> {
    let creator = employee(&["clients.create"]).await?;
    app.post("/admin/clients")
        .acting_as(&creator)
        .json(client_data())
        .await
        .assert_redirect();
    let client = Client::query().first().await?.unwrap();
    let viewer = employee(&["clients.view"]).await?;
    app.get(format!("/admin/clients/{}", client.id))
        .acting_as(&viewer)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/clients/Show")
        .has("client");
    app.get(format!("/admin/clients/{}", client.id))
        .acting_as(&creator)
        .await
        .assert_forbidden();
    app.get(format!("/admin/clients/{}/edit", client.id))
        .acting_as(&viewer)
        .await
        .assert_forbidden();
    app.put(format!("/admin/clients/{}", client.id))
        .acting_as(&viewer)
        .json(client_data())
        .await
        .assert_forbidden();
    Ok(())
}

fn logo_form() -> [(&'static str, &'static str); 5] {
    [
        ("name", "Logo client"),
        ("contact_person_name", "Jane"),
        ("email", "jane@example.com"),
        ("status", "active"),
        ("onboarded_on", "2026-12-01"),
    ]
}

#[laravel::test]
async fn client_logos_are_saved_preserved_and_replaced(app: Application) -> laravel::Result<()> {
    let disk = storage::fake("public")?;
    let user = employee(&["clients.create", "clients.update", "clients.view"]).await?;
    app.post("/admin/clients")
        .acting_as(&user)
        .form(logo_form())
        .attach("logo", Attachment::fake_image("logo.png", 32, 32))
        .await
        .assert_redirect_to("/admin/clients");
    let client = Client::query().first().await?.unwrap();
    let old_path = client.logo_path.clone().unwrap();
    disk.assert_exists(&old_path).await;
    assert!(old_path.starts_with("clients/logos/"));
    app.put(format!("/admin/clients/{}", client.id))
        .acting_as(&user)
        .form(logo_form())
        .await
        .assert_redirect();
    assert_eq!(
        Client::find(client.id).await?.unwrap().logo_path.as_deref(),
        Some(old_path.as_str())
    );
    disk.assert_exists(&old_path).await;
    app.put(format!("/admin/clients/{}", client.id))
        .acting_as(&user)
        .form(logo_form())
        .attach("logo", Attachment::fake_image("replacement.png", 64, 64))
        .await
        .assert_redirect();
    let updated = Client::find(client.id).await?.unwrap();
    assert_ne!(updated.logo_path.as_ref(), Some(&old_path));
    disk.assert_exists(updated.logo_path.as_deref().unwrap()).await;
    disk.assert_missing(&old_path).await;
    Ok(())
}

#[laravel::test]
async fn client_logos_reject_non_images_and_oversized_files(app: Application) -> laravel::Result<()> {
    let _disk = storage::fake("public")?;
    let user = employee(&["clients.create"]).await?;
    app.post("/admin/clients")
        .acting_as(&user)
        .form(logo_form())
        .attach("logo", Attachment::from_data("not an image", "logo.png"))
        .await
        .assert_invalid(&["logo"]);
    app.post("/admin/clients")
        .acting_as(&user)
        .form(logo_form())
        .attach("logo", Attachment::fake("large.png", 2049))
        .await
        .assert_invalid(&["logo"]);
    app.assert_database_count("clients", 0).await;
    Ok(())
}
