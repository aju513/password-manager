use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema().create("clients", |table| {
        table.id();
        table.string("name").index();
        table.string("contact_person_name");
        table.string("email");
        table.string("phone").length(50).nullable();
        table.enumeration("status", ["prospect", "active", "on_hold", "inactive"]);
        table.foreign_id("assigned_to").nullable().references("users").null_on_delete();
        table.date("onboarded_on");
        table.date("launched_on").nullable();
        table.text("address").nullable();
        table.text("notes").nullable();
        table.json("password_configs");
        table.timestamps();
        table.soft_deletes();
    }).await
}
