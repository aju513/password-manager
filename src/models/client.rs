use laravel::db::Json;
use laravel::model::model;
use laravel::prelude::Enum;
use laravel::time::{Timestamp, civil::Date};
use serde::{Deserialize, Serialize};

#[model]
pub struct Client {
    pub id: u64,
    pub name: String,
    pub logo_path: Option<String>,
    pub contact_person_name: String,
    pub email: String,
    pub phone: Option<String>,
    pub status: ClientStatus,
    pub assigned_to: Option<u64>,
    pub onboarded_on: Date,
    pub launched_on: Option<Date>,
    pub address: Option<String>,
    pub notes: Option<String>,
    pub password_configs: Json<Vec<PasswordConfig>>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum ClientStatus {
    Prospect,
    Active,
    OnHold,
    Inactive,
}

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum PasswordConfig {
    Cpanel,
    Mailchimp,
    Gmail,
    Stripe,
    ImagineAdmin,
}

impl PasswordConfig {
    pub fn options() -> Vec<serde_json::Value> {
        [
            (Self::Cpanel, "cPanel"),
            (Self::Mailchimp, "Mailchimp"),
            (Self::Gmail, "Gmail"),
            (Self::Stripe, "Stripe"),
            (Self::ImagineAdmin, "Imagine Admin"),
        ]
        .into_iter()
        .map(|(value, label)| serde_json::json!({ "value": value, "label": label }))
        .collect()
    }
}
