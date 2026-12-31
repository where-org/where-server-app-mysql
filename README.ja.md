<p align="right">
  <a href="https://github.com/where-org/where-server-app-mysql/blob/main/README.md">EN</a> | JA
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

## インストール
```sh
npm i @where-org/where-server-app-mysql
```

## 設定

`config/server-app.yaml` に次を書きます。

- `[...]` - プレースホルダー。値に置き換えます
- `${VAR:-default}` - 環境変数。無いときは既定値になります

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

`credential` は、mysql2 の `mysql.createPool()` に渡します。`supportBigNumbers` の既定は `true` です。mysql2 の[プールのオプション](https://sidorares.github.io/node-mysql2/docs/examples/connections/create-pool)をすべて使えます。

| キー | 説明 |
|---|---|
| `host` | サーバーのホスト |
| `port` | サーバーのポート |
| `user` | ユーザー名 |
| `password` | パスワード |
| `database` | データベース名 |

MySQL 8.0 以降の既定の認証は `caching_sha2_password` です。この認証のユーザーで接続するには、次のどれかを設定します。

| オプション | 説明 |
|---|---|
| `ssl` | TLS で接続する。本番ではこれを使う |
| `serverPublicKey` | サーバーの RSA 公開鍵 |
| `allowPublicKeyRetrieval: true` | RSA 公開鍵をサーバーから受け取る。通信経路の途中で鍵をすり替えられると、パスワードが漏れる |

接続ごとに、セッションの `sql_mode` に `NO_BACKSLASH_ESCAPES` を足します。文字列の中のバックスラッシュを、そのままの文字として扱うためです。

scope はテーブル名です。テーブルは先に作っておきます。

## 条件

- `*` と `!*` は、列の照合順序に従います。既定の照合順序は、大文字と小文字を区別しません。
- `=` と `!` は、列の照合順序に従います。既定の照合順序は、大文字と小文字を区別しません。
- null の行は、昇順で先頭、降順で末尾になります。

## 応答

- `get` は、行をオブジェクトで返します。
- `post` は `[{ id }]` を返します。最初に追加した行の `AUTO_INCREMENT` の id です。`AUTO_INCREMENT` の無いテーブルでは `0` になります。
- 変わった行ごとに、`put` は `{ update: true }`、`delete` は `{ delete: true }` を返します。
- `put` と `delete` は、変わる行が無いと 404 を返します。
- SQL のエラーは 404、データベースへの接続エラーは 500 を返します。

## 返る値

| 列 | 返る値 |
|---|---|
| INTEGER、BIGINT | 数値。安全な範囲を超える整数は文字列 |
| DOUBLE | 数値 |
| DECIMAL | 文字列 |
| BOOLEAN | `1` か `0` |
| DATE、TIMESTAMP | UTC の ISO 8601 の文字列 |

日時は、Node.js のプロセスのローカル時刻で、タイムゾーンを付けずに書き込みます。
