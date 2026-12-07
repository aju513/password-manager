use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema().alter("clients", |table| {
        table.string("logo_path").nullable();
    }).await
}
