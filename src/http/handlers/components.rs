use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};

use crate::models::User;

pub async fn index(user: Authenticated<User>) -> Page {
    inertia::render("admin/Components", props! { userName => &user.name })
}
