import { promisify } from 'util';
import mysql from 'mysql';

const app = async (config, where, dep) => {

  const { common } = where;

  const { sql } = where.app,
        { status } = where.define;

  const credential = await config.requestStaticCredential(),
        pool = mysql.createPool(credential);

  pool.query = promisify(pool.query);

  const escape = {
    key: (key) => {
      return `\`${key}\``;
    },

    value: (value) => {
      if (common.util.date.isDate(value)) {
        const dateValue = (common.util.date.stringvalue);
        return `'${dateValue}'`;
      }

      if (typeof value !== 'string') {
        return pool.escape(value);
      }

      const escapeValue = value.replace(/'/g, "''");
      return `'${escapeValue}'`;
    }
  };

  const app = {

    get: async (ref, scope, condition) => {

      const q = sql.select(scope, condition, escape);

      ;;; where.log({q});

      return await pool.query(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

    },

    post: async (ref, scope, data) => {

      const q = sql.insert(scope, data, escape);

      //;;; where.log({q});

      const res = await pool.query(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [{ id: res.insertId }];

    },

    put: async (ref, scope, data, condition) => {

      const q = sql.update(scope, data, condition, escape);

      //;;; where.log({q});

      const res = await pool.query(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [...Array(res.affectedRows)].map(() => ({ update: true }));

    },

    delete: async (ref, scope, condition) => {

      const q = sql.delete(scope, condition, escape);
      ;;; where.log({q});

      const res = await pool.query(q).catch(err => {
        throw new where.ServerException(status.code404.number, err.message);
      });

      return [...Array(res.affectedRows)].map(() => ({ delete: true }));

    }

  };

  return app;

}

export { app };
