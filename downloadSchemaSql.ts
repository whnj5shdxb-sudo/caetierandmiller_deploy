import { downloadTextFile } from './download';

const schemaSql = `-- schema.sql (MySQL 8.x / utf8mb4)
SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS sender_account (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(128) NOT NULL,
  provider VARCHAR(64) NOT NULL,
  channel_type VARCHAR(32) NOT NULL,
  credential_ref VARCHAR(256) NOT NULL,
  sender_id VARCHAR(64) NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sender_account_provider_status (provider, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
`;

export function downloadSchemaSql(filename: string = 'schema.sql') {
  downloadTextFile(filename, schemaSql, 'text/sql');
}

