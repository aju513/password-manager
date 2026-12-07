use laravel::crypt::Encrypted;
use laravel::model::model;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

use super::PasswordConfig;

#[model]
pub struct PasswordManager {
    pub id: u64,
    pub client_id: u64,
    #[serde(skip)]
    pub credentials: Encrypted<Vec<Credential>>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}

#[derive(Clone, Serialize, Deserialize)]
pub struct Credential {
    pub config: PasswordConfig,
    pub url: Option<String>,
    pub username: String,
    pub password: String,
    pub notes: Option<String>,
}

impl Credential {
    pub fn details(&self) -> serde_json::Value {
        serde_json::json!({ "config": self.config, "url": self.url, "username": self.username, "notes": self.notes, "hasPassword": !self.password.is_empty() })
    }
}
