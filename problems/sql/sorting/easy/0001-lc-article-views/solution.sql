-- 書寫區（SQL 解）：在這裡寫你的 PostgreSQL 查詢。
-- WebStorm 會對 .sql 檔原生高亮 / 補全（記得把方言設為 PostgreSQL）。

SELECT DISTINCT author_id AS id
FROM views
WHERE author_id = viewer_id
ORDER BY id;
