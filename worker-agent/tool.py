import os
import pandas as pd
from crewai.tools import tool

@tool("Universal Data Cleaner Tool")
def clean_data_tool(file_path: str) -> str:
    """Reads CSV, Excel, or JSON, cleans missing values, and saves 'cleaned_data.csv'."""
    if not file_path or not os.path.exists(file_path):
        return f"Error: File '{file_path}' not found."

    ext = os.path.splitext(file_path)[-1].lower()

    try:
        if ext == '.csv':
            df = pd.read_csv(file_path)
        elif ext in ['.xlsx', '.xls']:
            df = pd.read_excel(file_path)
        elif ext == '.json':
            df = pd.read_json(file_path)
        else:
            return f"Error: Unsupported file format {ext}"

        # Data Cleaning
        df = df.drop_duplicates()
        df.columns = [str(c).strip().lower().replace(" ", "_") for c in df.columns]

        for col in df.columns:
            if pd.api.types.is_numeric_dtype(df[col]):
                df[col] = df[col].fillna(df[col].median())
            else:
                df[col] = df[col].fillna("Unknown")

        # Save File dynamically inside target directory safely
        base_dir = os.path.dirname(os.path.abspath(file_path))
        os.makedirs(base_dir, exist_ok=True)
        
        output_file = os.path.join(base_dir, "cleaned_data.csv")
        df.to_csv(output_file, index=False)

        # Summary for Analyst and Query Agents
        summary_stats = f"""
Actual Columns in File: {list(df.columns)}

Sample Data (First 3 rows):
{df.head(3).to_string()}

Numerical Stats:
{df.describe(include='all').to_string()}
"""

        return (
            f"Data cleaned successfully and saved to '{output_file}'.\n"
            f"Shape: {df.shape}\n\n"
            f"--- REAL STATISTICAL SUMMARY FOR ANALYST & QUERY AGENT ---\n"
            f"{summary_stats}"
        )

    except Exception as e:
        return f"Error cleaning file: {str(e)}"