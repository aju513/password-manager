use app::{models::User, seeders};
use laravel::testing::prelude::*;

#[laravel::test]
async fn users_can_login_with_username(app: Application) -> laravel::Result<()> {
    let user = laravel::model::create!(User::factory() { username: "alice" }).await?;
    app.post("/login")
        .form([("login", "ALICE"), ("password", "password")])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn users_can_login_with_email(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.post("/login")
        .form([("login", user.email.as_str()), ("password", "password")])
        .await
        .assert_redirect_to("/admin")
        .assert_authenticated_as(&user);
    Ok(())
}

#[laravel::test]
async fn invalid_credentials_do_not_login(app: Application) -> laravel::Result<()> {
    let _user = laravel::model::create!(User::factory() { username: "alice" }).await?;
    for login in ["alice", "missing", "missing@example.com"] {
        app.post("/login")
            .from("/login")
            .form([("login", login), ("password", "incorrect")])
            .await
            .assert_redirect_back_with_errors(&["login"])
            .assert_guest();
    }
    Ok(())
}

#[laravel::test]
async fn admin_seeder_can_run_twice(app: Application) -> laravel::Result<()> {
    app.seed(seeders::admin).await;
    app.seed(seeders::admin).await;
    app.assert_database_count("users", 1).await;
    app.assert_database_has("users", json!({"username": "admin", "email": "admin@example.com"}))
        .await;
    app.post("/login")
        .form([("login", "admin"), ("password", "password")])
        .await
        .assert_authenticated();
    Ok(())
}
