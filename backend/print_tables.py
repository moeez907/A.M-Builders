import asyncio
from database import engine

async def print_tables():
    from sqlalchemy import text
    async with engine.begin() as conn:
        def get_tables(sync_conn):
            result = sync_conn.execute(text("SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';"))
            return [row[0] for row in result]
        tables = await conn.run_sync(get_tables)
        print("Tables in database:", tables)

if __name__ == '__main__':
    asyncio.run(print_tables())
