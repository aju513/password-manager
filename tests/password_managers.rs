use app::{
    models::{Client, ClientStatus, Credential, PasswordConfig, PasswordManager, User},
    seeders,
};
use laravel::db::{self, Json};
use laravel::model::{create, update};
use laravel::testing::prelude::*;
use laravel::time::civil::Date;
use spatie_permission::HasRoles;

async fn employee(permissions: &[&str]) -> laravel::Result<User> {
    seeders::permissions().await?;
    let user = User::factory().create().await?;
    for permission in permissions {
        user.give_permission_to(*permission).await?;
    }
    Ok(user)
}

async fn client(configs: Vec<PasswordConfig>) -> laravel::Result<Client> {
    create!(Client {
        name: "Test client",
        contact_person_name: "Jane",
        email: "jane@example.com",
        status: ClientStatus::Active,
        onboarded_on: "2026-12-01".parse::<Date>()?,
        password_configs: Json(configs)
    })
    .await
}

fn data(client_id: u64) -> serde_json::Value {
    json!({"client_id":client_id,"entries":[{"config":"cpanel","url":"https://example.com/login","username":"client-admin","password":"super-secret-123","notes":"Account notes"}]})
}

async fn record(client_id: u64) -> laravel::Result<PasswordManager> {
    create!(PasswordManager {
        client_id,
        credentials: vec![Credential {
            config: PasswordConfig::Cpanel,
            url: None,
            username: "hidden-user".into(),
            password: "stored-secret-123".into(),
            notes: None
        }]
    })
    .await
}

#[laravel::test]
async fn password_manager_requires_permissions(app: Application) -> laravel::Result<()> {
    let user = employee(&[]).await?;
    let client = client(vec![PasswordConfig::Cpanel]).await?;
    let record = record(client.id).await?;
    app.get("/admin/password-managers").await.assert_redirect_to("/login");
    app.get("/admin/password-managers")
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.get("/admin/password-managers/create")
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(data(client.id))
        .await
        .assert_forbidden();
    app.get(format!("/admin/password-managers/{}", record.id))
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.get(format!("/admin/password-managers/{}/edit", record.id))
        .acting_as(&user)
        .await
        .assert_forbidden();
    app.put(format!("/admin/password-managers/{}", record.id))
        .acting_as(&user)
        .json(data(client.id))
        .await
        .assert_forbidden();
    app.get(format!("/admin/password-managers/{}/secrets?config=cpanel", record.id))
        .acting_as(&user)
        .await
        .assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn passwords_are_encrypted_and_excluded_from_pages(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.create", "passwords.view", "passwords.update"]).await?;
    let client = client(vec![PasswordConfig::Cpanel]).await?;
    app.get("/admin/password-managers/create")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/password-managers/Form")
        .has("clients");
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(data(client.id))
        .await
        .assert_redirect_to("/admin/password-managers");
    let record = PasswordManager::query().first().await?.unwrap();
    let id = record.id;
    let ciphertext = db::query!("SELECT credentials FROM password_managers WHERE id = {id}")
        .scalar::<String>()
        .await?
        .unwrap();
    assert!(!ciphertext.contains("super-secret-123"));
    assert!(!ciphertext.contains("client-admin"));
    assert_eq!(record.credentials[0].password, "super-secret-123");
    assert!(serde_json::to_value(&record)?.get("credentials").is_none());
    for path in [
        "/admin/password-managers".to_string(),
        format!("/admin/password-managers/{id}"),
        format!("/admin/password-managers/{id}/edit"),
    ] {
        app.get(path)
            .acting_as(&user)
            .await
            .assert_ok()
            .assert_dont_see("super-secret-123");
    }
    app.get(format!("/admin/password-managers/{id}/secrets?config=cpanel"))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_header("cache-control", "no-store, private")
        .assert_json(json!({"password":"super-secret-123"}));
    Ok(())
}

#[laravel::test]
async fn password_form_preserves_whitespace_and_blank_edits(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.create", "passwords.update"]).await?;
    let client = client(vec![PasswordConfig::Cpanel]).await?;
    app.post("/admin/password-managers")
        .acting_as(&user)
        .form([
            ("client_id", client.id.to_string()),
            ("entries[0][config]", "cpanel".into()),
            ("entries[0][username]", "admin".into()),
            ("entries[0][password]", "  spaced password  ".into()),
        ])
        .await
        .assert_redirect();
    let record = PasswordManager::query().first().await?.unwrap();
    assert_eq!(record.credentials[0].password, "  spaced password  ");
    app.put(format!("/admin/password-managers/{}", record.id))
        .acting_as(&user)
        .json(json!({"client_id":client.id,"entries":[{"config":"cpanel","username":"updated","password":""}]}))
        .await
        .assert_redirect();
    let updated = PasswordManager::find(record.id).await?.unwrap();
    assert_eq!(updated.credentials[0].password, "  spaced password  ");
    assert_eq!(updated.credentials[0].username, "updated");
    app.get(format!("/admin/password-managers/{}/secrets?config=cpanel", record.id))
        .acting_as(&user)
        .await
        .assert_forbidden();
    Ok(())
}

#[laravel::test]
async fn only_client_selected_services_can_be_saved(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.create"]).await?;
    let client = client(vec![PasswordConfig::Cpanel]).await?;
    let mut input = data(client.id);
    input["entries"][0]["config"] = json!("stripe");
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(input)
        .await
        .assert_invalid(&["entries.0.config"]);
    let mut input = data(client.id);
    input["entries"][0]["password"] = json!("");
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(input)
        .await
        .assert_invalid(&["entries.0.password"]);
    let mut input = data(client.id);
    let duplicate = input["entries"][0].clone();
    input["entries"].as_array_mut().unwrap().push(duplicate);
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(input)
        .await
        .assert_invalid(&["entries.1.config"]);
    app.assert_database_count("password_managers", 0).await;
    Ok(())
}

#[laravel::test]
async fn clients_cannot_have_duplicate_or_reassigned_password_records(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.create", "passwords.update"]).await?;
    let first = client(vec![PasswordConfig::Cpanel]).await?;
    let second = client(vec![PasswordConfig::Cpanel]).await?;
    let record = record(first.id).await?;
    app.post("/admin/password-managers")
        .acting_as(&user)
        .json(data(first.id))
        .await
        .assert_invalid(&["client_id"]);
    app.put(format!("/admin/password-managers/{}", record.id))
        .acting_as(&user)
        .json(data(second.id))
        .await
        .assert_invalid(&["client_id"]);
    app.assert_database_count("password_managers", 1).await;
    Ok(())
}

#[laravel::test]
async fn disabled_client_services_cannot_be_revealed(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.view", "passwords.update"]).await?;
    let mut client = client(vec![PasswordConfig::Cpanel]).await?;
    let record = record(client.id).await?;
    update!(client {
        password_configs: Json(vec![PasswordConfig::Gmail])
    })
    .await?;
    app.get(format!("/admin/password-managers/{}", record.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_dont_see("hidden-user");
    app.get(format!("/admin/password-managers/{}/edit", record.id))
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_dont_see("hidden-user");
    app.get(format!("/admin/password-managers/{}/secrets?config=cpanel", record.id))
        .acting_as(&user)
        .await
        .assert_not_found();
    app.put(format!("/admin/password-managers/{}",record.id)).acting_as(&user).json(json!({"client_id":client.id,"entries":[{"config":"gmail","username":"gmail-user","password":"new-secret"}]})).await.assert_redirect();
    let saved = PasswordManager::find(record.id).await?.unwrap();
    assert_eq!(saved.credentials.len(), 2);
    assert!(
        saved
            .credentials
            .iter()
            .any(|entry| entry.config == PasswordConfig::Cpanel && entry.password == "stored-secret-123")
    );
    Ok(())
}

#[laravel::test]
async fn invalid_password_form_never_flashes_credentials(app: Application) -> laravel::Result<()> {
    let user = employee(&["passwords.create"]).await?;
    let client = client(vec![PasswordConfig::Cpanel]).await?;
    app.post("/admin/password-managers")
        .from("/admin/password-managers/create")
        .acting_as(&user)
        .form([
            ("client_id", client.id.to_string()),
            ("entries[0][config]", "cpanel".into()),
            ("entries[0][username]", "".into()),
            ("entries[0][password]", "never-flash-this".into()),
        ])
        .await
        .assert_redirect_back_with_errors(&["entries.0.username"])
        .assert_session_missing_input("entries");
    Ok(())
}
