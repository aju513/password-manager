use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Inertia, Page, props};
use laravel::prelude::*;
use laravel::rate_limit::{self, Limit};
use laravel::validation::ValidRequest;
use laravel::validation::invalid;

use crate::models::User;

use super::dashboard;

#[laravel::input]
#[validate(anyone)]
pub struct Login {
    #[transform(lowercase)]
    #[validate(required, max_length(255))]
    login: String,
    #[validate(required)]
    password: Password,
    #[serde(default)]
    remember: bool,
}

#[laravel::auth::page(login)]
pub async fn create() -> Page {
    inertia::render("auth/Login", props! {})
}

pub async fn store(auth: Auth<User>, form: ValidRequest<Login>) -> laravel::Result<Redirect> {
    let limit = Limit::per_minute(5);
    let key = format!("login:{}|{}", form.login, form.request().ip());
    rate_limit::check(&key, limit).await??;

    let email = if form.login.contains('@') {
        form.login.clone()
    } else {
        User::query()
            .filter(User::username.eq(&form.login))
            .first()
            .await?
            .map(|user| user.email)
            .unwrap_or_default()
    };

    let Some(user) = auth.validate(&email, &form.password).await? else {
        rate_limit::hit(&key, limit).await?;
        invalid!(login => "These credentials do not match our records.");
    };

    auth.login(&user).remember(form.remember).await?;

    rate_limit::clear(&key).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn destroy(auth: Auth<User>, inertia: Inertia) -> laravel::Result<Redirect> {
    auth.logout().await?;
    inertia.clear_history();

    Ok(redirect!(create))
}
