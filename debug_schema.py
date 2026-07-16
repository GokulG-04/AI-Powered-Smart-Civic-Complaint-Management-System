import sqlite3

def check_db():
    try:
        conn = sqlite3.connect("backend/civic_complaints.db")
        cursor = conn.cursor()
        
        print("Checking 'departments' table columns:")
        cursor.execute("PRAGMA table_info(departments)")
        columns = [row[1] for row in cursor.fetchall()]
        print(f"Columns: {columns}")
        
        if "email" not in columns:
            print("❌ MISSING COLUMN: 'email' in 'departments' table.")
        else:
            print("✅ 'email' column exists.")
            
        print("\nChecking 'departments' data:")
        cursor.execute("SELECT * FROM departments")
        print(cursor.fetchall())
        
        conn.close()
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    check_db()
