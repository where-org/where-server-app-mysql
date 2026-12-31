<p align="right">
  EN | <a href="https://github.com/where-org/where-server-app-mysql/blob/main/README.ja.md">JA</a>
</p>

<h1 align="center">where-server-app-mysql</h1>

<p align="center">
  <i>where-server-app-module. Provides access to MySQL and MariaDB</i>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@where-org/where-server-app-mysql"><img src="https://img.shields.io/npm/v/@where-org/where-server-app-mysql?labelColor=222&color=fff" alt="npm"></a>
  <a href="https://www.npmjs.com/package/@where-org/where-server-app-mysql"><img src="https://img.shields.io/node/v/@where-org/where-server-app-mysql?labelColor=222&color=fff" alt="Node.js"></a>
  <a href="https://github.com/where-org/where-server-app-mysql/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/@where-org/where-server-app-mysql?labelColor=222&color=fff" alt="License"></a>
</p>

## Installation
```sh
npm i @where-org/where-server-app-mysql
```

## Configuration

Add the following to `config/server-app.yaml`.

- `[...]` - placeholder, replace with your value
- `${VAR:-default}` - environment variable with default value

```yaml
[APP_NAME]:

  app:
    module: '@where-org/where-server-app-mysql'
    credential:
      host    : ${MYSQL_HOST:-localhost}
      port    : ${MYSQL_PORT:-3306}
      user    : ${MYSQL_USER}
      password: ${MYSQL_PASSWORD}
      database: ${MYSQL_DATABASE}
```

`credential` is passed to `mysql.createPool()` of mysql2, with `supportBigNumbers: true` as the default. Any [pool option](https://sidorares.github.io/node-mysql2/docs/examples/connections/create-pool) of the mysql2 package can be used.

| Field      | Description          |
| ---------- | -------------------- |
| `host`     | Host of the server.  |
| `port`     | Port of the server.  |
| `user`     | User name.           |
| `password` | Password.            |
| `database` | Database name.       |

MySQL 8.0 and later use `caching_sha2_password` by default. To connect to a user with it, set one of the following options.

| Option                          | Description                                                                 |
| ------------------------------- | --------------------------------------------------------------------------- |
| `ssl`                           | Connect over TLS. Use this in production.                                   |
| `serverPublicKey`               | The RSA public key of the server.                                           |
| `allowPublicKeyRetrieval: true` | Get the RSA public key from the server. A host on the network path can replace the key and get the password. |

Each connection adds `NO_BACKSLASH_ESCAPES` to the session `sql_mode`, so that backslashes in strings are treated as plain characters.

Each scope is a table name. Create the tables beforehand.

## Conditions

- `*` and `!*` follow the collation of the column. The default collations ignore case.
- `=` and `!` follow the collation of the column. The default collations ignore case.
- Rows with null come first in ascending order and last in descending order.

## Responses

- `get` returns the rows as objects.
- `post` returns `[{ id }]`, the `AUTO_INCREMENT` id of the first inserted row. It is `0` for a table without `AUTO_INCREMENT`.
- `put` returns `{ update: true }` and `delete` returns `{ delete: true }` for each changed row.
- `put` and `delete` that change no rows return 404.
- SQL errors return 404. Connection errors to the database return 500.

## Values

| Column          | Returned as                                      |
| --------------- | ------------------------------------------------ |
| INTEGER, BIGINT | number, or string outside the safe integer range |
| DOUBLE          | number                                           |
| DECIMAL         | string                                           |
| BOOLEAN         | `1` or `0`                                       |
| DATE, TIMESTAMP | ISO 8601 string in UTC                           |

Date values are written in the local time of the Node.js process, without a time zone.
