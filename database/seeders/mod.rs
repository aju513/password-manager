use laravel::db::seeder;
use laravel::model::create;
use spatie_permission::HasRoles;

mod permissions;
pub use permissions::{permissions, roles};

use crate::config::services::Admin;
use crate::models::User;

#[seeder(default, without_events)]
pub async fn database() -> laravel::Result<()> {
    admin().await
}

#[seeder(without_events)]
pub async fn admin() -> laravel::Result<()> {
    roles().await?;
    let settings = laravel::config();
    let config = settings.section::<Admin>();
    if let Some(user) = User::query()
        .filter(User::email.eq(config.email.to_lowercase()))
        .first()
        .await?
    {
        if user.get_role_names().await?.is_empty() {
            user.assign_role("admin").await?;
        }
        return Ok(());
    }

    let user = create!(User {
        name: "Administrator",
        username: config.username.to_lowercase(),
        email: config.email.to_lowercase(),
        password: &config.password,
        email_verified_at: laravel::now(),
    })
    .await?;
    user.assign_role("admin").await?;

    Ok(())
}
