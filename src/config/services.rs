use laravel::config::Section;

#[derive(Debug, Clone, Section)]
pub struct Sentry {
    #[env("SENTRY_DSN")]
    pub dsn: Option<String>,
}

#[derive(Clone, Section)]
pub struct Admin {
    #[env("ADMIN_USERNAME", default = "admin")]
    pub username: String,
    #[env("ADMIN_EMAIL", default = "admin@example.com")]
    pub email: String,
    #[env("ADMIN_PASSWORD", default = "password")]
    pub password: String,
}
