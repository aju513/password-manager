use app::models::User;
use laravel::testing::prelude::*;

#[laravel::test]
async fn guests_cannot_view_components(app: Application) {
    app.get("/admin/components").await.assert_redirect_to("/login");
}

#[laravel::test]
async fn signed_in_users_can_view_components(app: Application) -> laravel::Result<()> {
    let user = User::factory().create().await?;
    app.get("/admin/components")
        .acting_as(&user)
        .await
        .assert_ok()
        .assert_inertia()
        .component("admin/Components")
        .has("userName");
    Ok(())
}
