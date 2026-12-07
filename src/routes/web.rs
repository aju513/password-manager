use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::http::middleware::{PreventRequestForgery, Throttle};
use laravel::prelude::*;

use crate::http::handlers::{clients, components, dashboard, password_managers, password_secrets, sessions};

pub fn routes(route: &mut Router) {
    route.get("/", async || redirect!(dashboard::show));

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route
            .post("/login", sessions::store)
            .middleware(Throttle::per_minute(30).bucket("login"));
    });

    route.middleware(Authenticate).group(|route| {
        route.get("/admin", dashboard::show);
        route.get("/admin/components", components::index);
        route.get("/admin/password-managers", password_managers::index);
        route.get("/admin/password-managers/create", password_managers::create);
        route.post("/admin/password-managers", password_managers::store);
        route.get("/admin/password-managers/{password_manager}", password_managers::show);
        route.get(
            "/admin/password-managers/{password_manager}/edit",
            password_managers::edit,
        );
        route.put("/admin/password-managers/{password_manager}", password_managers::update);
        route
            .get(
                "/admin/password-managers/{password_manager}/secrets",
                password_secrets::show,
            )
            .middleware(Throttle::per_minute(30).bucket("password-secrets"));
        route.get("/admin/clients", clients::index);
        route.get("/admin/clients/create", clients::create);
        route.get("/admin/clients/{client}", clients::show);
        route.post("/admin/clients", clients::store);
        route.get("/admin/clients/{client}/edit", clients::edit);
        route.put("/admin/clients/{client}", clients::update);
        route.post("/logout", sessions::destroy);
    });

    route
        .fallback(async || laravel::abort(404))
        .without_middleware::<PreventRequestForgery>();
}
