use app::{models::User, seeders};
use laravel::model::{create, update};
use laravel::testing::prelude::*;
use spatie_permission::{HasRoles, PermissionRegistrar};

#[laravel::test]
async fn permission_seeder_is_repeatable_and_preserves_custom_permissions(app: Application) -> laravel::Result<()> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    registrar.create_permission("reports.export", "web").await?;
    app.seed(seeders::permissions).await;
    app.seed(seeders::permissions).await;
    app.assert_database_count("permissions", 27).await;
    app.assert_database_has(
        "permissions",
        json!({"name": "domain_hosting.update", "guard_name": "web"}),
    )
    .await;
    app.assert_database_has("permissions", json!({"name": "reports.export"}))
        .await;
    Ok(())
}

#[laravel::test]
async fn users_inherit_roles_and_keep_direct_permissions(app: Application) -> laravel::Result<()> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let viewer = registrar.create_role("viewer", "web", None).await?;
    let editor = registrar.create_role("editor", "web", None).await?;
    registrar.create_permission("clients.view", "web").await?;
    registrar.create_permission("clients.update", "web").await?;
    viewer.give_permission_to("clients.view").await?;
    editor.give_permission_to("clients.update").await?;
    let user = User::factory().create().await?;
    let unassigned = User::factory().create().await?;
    user.assign_role(&viewer).await?;
    user.assign_role(&editor).await?;
    assert!(user.has_permission_to("clients.view").await?);
    assert!(user.has_permission_to("clients.update").await?);
    assert!(!user.check_permission_to("unknown.permission").await?);
    assert!(!unassigned.has_permission_to("clients.view").await?);
    user.give_permission_to("clients.view").await?;
    user.remove_role(&viewer).await?;
    assert!(user.has_permission_to("clients.view").await?);
    user.revoke_permission_to("clients.view").await?;
    assert!(!user.has_permission_to("clients.view").await?);
    assert!(user.has_permission_to("clients.update").await?);
    app.assert_database_count("model_has_roles", 1).await;
    app.assert_database_count("model_has_permissions", 0).await;
    Ok(())
}

#[laravel::test]
async fn default_seeder_assigns_admin_role_without_duplicates(app: Application) -> laravel::Result<()> {
    app.seed(seeders::database).await;
    app.seed(seeders::database).await;
    app.assert_database_count("roles", 1).await;
    app.assert_database_count("permissions", 26).await;
    app.assert_database_count("role_has_permissions", 26).await;
    app.assert_database_count("model_has_roles", 1).await;
    app.assert_database_count("users", 1).await;
    let user = User::first_where(User::username.eq("admin")).await?.unwrap();
    assert!(user.has_role("admin").await?);
    assert!(user.has_permission_to("roles.delete").await?);
    assert!(!user.check_permission_to("unknown.permission").await?);
    Ok(())
}

#[laravel::test]
async fn admin_seeder_preserves_existing_account_details(app: Application) -> laravel::Result<()> {
    let mut user =
        create!(User::factory() { email: "admin@example.com", username: "existing-admin", name: "Existing admin" })
            .await?;
    update!(user {
        password: "existing-password"
    })
    .await?;
    app.seed(seeders::admin).await;
    app.assert_database_has(
        "users",
        json!({"id": user.id, "name": "Existing admin", "username": "existing-admin"}),
    )
    .await;
    app.post("/login")
        .form([("login", "existing-admin"), ("password", "existing-password")])
        .await
        .assert_authenticated_as(&user);
    assert!(user.has_permission_to("users.view").await?);
    Ok(())
}

#[laravel::test]
async fn roles_in_different_guards_do_not_grant_web_permissions(_app: Application) -> laravel::Result<()> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let permission = registrar.create_permission("clients.view", "api").await?;
    let role = registrar.create_role("viewer", "web", None).await?;
    assert!(role.give_permission_to(&permission).await.is_err());
    let user = User::factory().create().await?;
    user.assign_role(&role).await?;
    assert!(!user.check_permission_to("clients.view").await?);
    Ok(())
}
