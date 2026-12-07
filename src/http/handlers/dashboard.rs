use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::User;

#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> Page {
    inertia::render("admin/Dashboard", props! { userName => &user.name })
}
