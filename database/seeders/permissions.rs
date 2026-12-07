use laravel::db::seeder;
use spatie_permission::PermissionRegistrar;

const MODULES: &[&str] = &["clients", "passwords", "users", "roles", "domain_hosting", "taskboard"];

#[seeder(without_events)]
pub async fn permissions() -> laravel::Result<()> {
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    for module in MODULES {
        for action in ["view", "create", "update", "delete"] {
            registrar
                .find_or_create_permission(&format!("{module}.{action}"), "web")
                .await?;
        }
    }
    for name in ["dashboard.view", "components.view"] {
        registrar.find_or_create_permission(name, "web").await?;
    }
    Ok(())
}

#[seeder(without_events)]
pub async fn roles() -> laravel::Result<()> {
    permissions().await?;
    let registrar = laravel::resolve::<PermissionRegistrar>().await?;
    let admin = registrar.find_or_create_role("admin", "web", None).await?;
    for module in MODULES {
        for action in ["view", "create", "update", "delete"] {
            admin.give_permission_to(format!("{module}.{action}")).await?;
        }
    }
    for name in ["dashboard.view", "components.view"] {
        admin.give_permission_to(name).await?;
    }
    Ok(())
}
