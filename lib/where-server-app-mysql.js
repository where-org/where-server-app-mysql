import { promisify } from 'util';
import mysql from 'mysql2';

const app = async (config, where, dep) => {

  const { common } = where;

  const { sql } = where.app,
        { status } = where.define;

  const credential = await config.requestStaticCredential(),
        pool = mysql.createPool({ supportBigNumbers: true, ...credential });

  pool.query = promisify(pool.query);

  // strings are escaped by doubling quotes only, so backslashes must not be escape characters
  pool.on('connection', connection => {

    connection.query("SET SESSION sql_mode = CONCAT_WS(',', NULLIF(@@SESSION.sql_mode, ''), 'NO_BACKSLASH_ESCAPES')", err => {
      if (err) {
        where.log({ error: err.message });
        connection.destroy();
      }
    });

  });

  const escape = {
    key: (key) => {
      return `\`${String(key).replace(/`/g, '``')}\``;
    },

    value: (value) => {
      if (common.util.date.isDate(value)) {

        if (isNaN(value)) {
          throw new where.ServerException(status.code400.number);
        }

        const dateValue = common.util.date.string(value);
        return `'${dateValue}'`;
      }

      // single values only (mysql expands objects to `key` = value, ... and arrays to a list)

      if (value === null || value === undefined || ['number', 'boolean', 'bigint'].includes(typeof value) || Buffer.isBuffer(value)) {
        return pool.escape(value);
      }

      if (typeof value !== 'string') {
        throw new where.ServerException(status.code400.number);
      }

      const escapeValue = value.replace(/'/g, "''");
      return `'${escapeValue}'`;
    }
  };

  // errors of the SQL are 404, errors of the connection (err.fatal) are thrown as they are (500)
  const failure = (err) => {

    if (err.fatal) {
      throw err;
    }

    throw new where.ServerException(status.code404.number, err.message);

  };

  const app = {

    get: async (ref, scope, condition) => {

      const q = sql.select(scope, condition, escape);

      ;;; where.log.debug({q});

      return await pool.query(q).catch(failure);

    },

    post: async (ref, scope, data) => {

      const q = sql.insert(scope, data, escape);

      //;;; where.log.debug({q});

      const res = await pool.query(q).catch(failure);

      return [{ id: res.insertId }];

    },

    put: async (ref, scope, data, condition) => {

      const q = sql.update(scope, data, condition, escape);

      //;;; where.log.debug({q});

      const res = await pool.query(q).catch(failure);

      if (res.affectedRows === 0) {
        throw new where.ServerException(status.code404.number);
      }

      return [...Array(res.affectedRows)].map(() => ({ update: true }));

    },

    delete: async (ref, scope, condition) => {

      const q = sql.delete(scope, condition, escape);
      ;;; where.log.debug({q});

      const res = await pool.query(q).catch(failure);

      return [...Array(res.affectedRows)].map(() => ({ delete: true }));

    },

    end: async () => {
      try {
        await promisify(pool.end.bind(pool))();
        ;;; where.log('mysql close');

      } catch(err) {
        ;;; where.log({ error: err.message });
      }
    },

  };

  return app;

}

export { app };
