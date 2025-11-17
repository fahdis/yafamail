import psycopg2
import base64
import sys
import json
import os
import traceback

def read_config(file_path):
    """
    Reads a JSON config file and returns its content as a dictionary.
    """
    try:
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)
        return data
    except FileNotFoundError:
        print(f"Error: File {file_path} not found.")
    except json.JSONDecodeError:
        print(f"Error: File {file_path} is not valid JSON.")
    return None


def connect_db(cfg):
    """Connect to PostgreSQL using config dict"""
    conn = psycopg2.connect(
        host=cfg.get("host"),
        port=cfg.get("port"),
        dbname=cfg.get("database"),
        user=cfg.get("username"),
        password=cfg.get("password"),
    )
    return conn


if __name__ == "__main__":
    clients_file = "/usr/winblue/datasources/clients.json"
    system_file = "/usr/winblue/datasources/system.json"

    pathSupp = "/var/mediabox/supp/"

    if len(sys.argv) <= 1:
        print(f"Usage: {sys.argv[0]} <path_to_config>")
        sys.exit(1)

    suppFile = ""

    args = json.loads(base64.b64decode(sys.argv[1].encode('utf-8')).decode('utf-8'))

    print(clients_file)

    data = args.get("parameters")
    idprocess = data.get("process-id")
    idOffer = data.get("offer-id")
    lists = data.get("lists").split(',')
    userid = args.get("user-id")
    offername = ""
    sponsor = ""
    sponsor_id = 0
    updated_rows = 0
    production_id = 0
    pid = os.getpid()

    clients = read_config(clients_file)
    system = read_config(system_file)

    # Connect to master
    conn_master = connect_db(system)
    print("✅ Connected to system DB")

    # Connect to lists
    conn_lists = connect_db(clients)
    print("✅ Connected to clients DB")

    try:
        with conn_master.cursor() as cur:
            cur.execute("SELECT * FROM affiliate.suppressions WHERE id = %s;", (idprocess,))
            process = cur.fetchone()
            if not process:
                print(f"❌ Process with id {idprocess} not found.")
                sys.exit(1)

        with conn_master.cursor() as cur:
            cur.execute("SELECT * FROM affiliate.offers WHERE id = %s;", (idOffer,))
            offer = cur.fetchone()
            if not offer:
                cur.execute("update affiliate.suppressions set progress ='0%%', status = 'Error',  finish_time = now() where id = %s;", (idprocess,))
                conn_master.commit()
                sys.exit(1)
            print(f"Offer suppression file: {offer[0]}")
            sponsor_id = offer[2]
            offername = offer[1]
            production_id = offer[4]
            suppFile = offer[22]

        with conn_master.cursor() as cur:
            cur.execute("SELECT * FROM affiliate.affiliate_networks WHERE id = %s;", (sponsor_id,))
            sponsor = cur.fetchone()[0]

        with conn_master.cursor() as cur:
            cur.execute("update affiliate.suppressions set progress ='0%%', status = 'running', start_time = now(), process_id = %s  where id = %s;", (pid,idprocess,))
            conn_master.commit()

        # Read suppression file with fast method
        suppdata = set()
        with open(suppFile, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                line = line.strip()
                if line:
                    suppdata.add(line.lower())

        print(f"Suppression entries loaded: {len(suppdata)}")

        with conn_master.cursor() as cur:
            cur.execute("update affiliate.suppressions set progress = '25%%' where id = %s;", (idprocess,))
            conn_master.commit()

        # check if suppression file is empty
        if not suppdata:
            print("❌ Suppression file is empty.")
            with conn_master.cursor() as cur:
                cur.execute("update affiliate.suppressions set progress ='0%%', status = 'Error',  finish_time = now() where id = %s;", (idprocess,))
                conn_master.commit()
            sys.exit(1)

        # check first item on suppdata has '@' or not to know if it contains md5 or email to know how to compare with database
        first_item = next(iter(suppdata))
        compare_type = "email_md5" if "@" not in first_item else "email"
        print(f"Comparing using: {compare_type}")

        # read md5 from listname on database fast method
        for listName in lists:
            print(f"Processing list: {listName}")
            
            # Validate and parse listName format (should be schema.table_name)
            # If it's just a number, try to look it up from the database
            if '.' not in listName:
                # Try to look up the list by ID from lists.data_lists table
                try:
                    list_id = int(listName.strip())
                    with conn_master.cursor() as cur:
                        cur.execute("SELECT table_schema, table_name FROM lists.data_lists WHERE id = %s;", (list_id,))
                        list_info = cur.fetchone()
                        if list_info:
                            schema_name = list_info[0]
                            table_name = list_info[1]
                            listName = f"{schema_name}.{table_name}"
                            print(f"✅ Looked up list ID {list_id}: {listName}")
                        else:
                            print(f"❌ List ID {list_id} not found in database")
                            raise ValueError(f"List ID {list_id} not found in database")
                except ValueError as e:
                    raise e
                except Exception as e:
                    print(f"❌ Invalid list format: {listName}. Expected format: schema.table_name or valid list ID")
                    raise ValueError(f"Invalid list format: {listName}. Expected format: schema.table_name or valid list ID. Error: {str(e)}")
            
            # Split into schema and table
            parts = listName.split('.', 1)  # Split only on first dot
            schema_name = parts[0].strip()
            table_name = parts[1].strip() if len(parts) > 1 else ''
            
            # Validate both parts are present
            if not schema_name or not table_name:
                print(f"❌ Invalid list format: {listName}. Both schema and table name are required.")
                raise ValueError(f"Invalid list format: {listName}. Both schema and table name are required.")
            
            isp = schema_name

            suppTableName = 'sup_list_'+str(sponsor_id)+'_'+str(production_id)

            # Load list entries from database
            md5s = set()
            with conn_lists.cursor() as cur:
                # Properly quote schema and table separately
                cur.execute(f'SELECT {compare_type} FROM "{schema_name}"."{table_name}";')
                rows = cur.fetchall()
                for row in rows:
                    md5s.add(row[0])

            print(f"List entries loaded: {len(md5s)}")

            # Find matches
            matches = suppdata.intersection(md5s)
            print(f"Matches found: {len(matches)}")

            #set matches to temp file fast method
            temp_file_path = "/tmp/matches.txt"
            with open(temp_file_path, "w", encoding="utf-8") as temp_file:
                for match in matches:
                    temp_file.write(f"{match}\n")
           
            # Bulk update matches in database use pg_read_file() and copy from stdin
            with conn_lists.cursor() as cur:
                quoted_table = f'"{suppTableName}"'
                # Fixed the triple-quoted string issue here
                cur.execute(f"""
                    CREATE TABLE IF NOT EXISTS suppressions.{quoted_table} (
                        id SERIAL PRIMARY KEY,
                        email_md5 TEXT
                    );
                """)
                conn_lists.commit()

                with open(temp_file_path, "r", encoding="utf-8") as temp_file:
                    cur.copy_expert(f"COPY suppressions.{quoted_table} (email_md5) FROM STDIN WITH (FORMAT text);", temp_file)
                conn_lists.commit()

                print("Temporary table populated.")

                updated_rows += cur.rowcount
                print(f"Rows updated in {listName}: {cur.rowcount}")
                #remove temp table
                print("Temporary table dropped.")
                print(f"Database updated. Rows affected: {updated_rows}")

        with conn_master.cursor() as cur:
            cur.execute("update affiliate.suppressions set progress = '100%%', emails_found= %s, status = 'Completed', finish_time = NOW() where id = %s;", (updated_rows,idprocess,))
            conn_master.commit()

        with conn_master.cursor() as cur:
            cur.execute("update affiliate.offers set last_suppression_updated_date = NOW() where id = %s;", (idOffer,))
            conn_master.commit()

        print("✅ Suppression process completed successfully!")

    except Exception as e:
        print(f"❌ Error occurred: {str(e)}")
        print(traceback.format_exc())
        try:
            with conn_master.cursor() as cur:
                cur.execute("update affiliate.suppressions set progress = '0%%', status = 'Error', finish_time = NOW() where id = %s;", (idprocess,))
                conn_master.commit()
            print("Status updated to Error in database")
        except Exception as db_error:
            print(f"❌ Failed to update error status in database: {str(db_error)}")
    finally:
        conn_master.close()
        conn_lists.close()
        print("Database connections closed")