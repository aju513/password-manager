use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema().create("password_managers", |table| {
        table.id();
        table.foreign_id("client_id").unique().constrained().cascade_on_delete();
        table.long_text("credentials");
        table.timestamps();
    }).await
}
