use laravel::auth::{Authenticated, Authorizable};
use laravel::prelude::*;
use serde_json::json;
use spatie_permission::permission_to;

use crate::models::{PasswordConfig, PasswordManager, User};

#[laravel::query]
pub struct SecretQuery {
    config: PasswordConfig,
}

pub async fn show(
    user: Authenticated<User>,
    password_manager: PasswordManager,
    Query(query): Query<SecretQuery>,
) -> laravel::Result<Response> {
    user.authorize(permission_to("passwords.view"), ()).await?;
    let client = super::password_managers::active_client(password_manager.client_id).await?;
    if !client.password_configs.contains(&query.config) {
        return Err(laravel::abort(404));
    }
    let entry = password_manager
        .credentials
        .iter()
        .find(|entry| entry.config == query.config)
        .ok_or_else(|| laravel::abort(404))?;
    Ok(Json(json!({"password": entry.password}))
        .with_header("cache-control", "no-store, private")
        .with_header("pragma", "no-cache"))
}
