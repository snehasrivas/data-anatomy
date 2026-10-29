from crewai import Task
from agents import cleaner_agent, analyst_agent
import pandas as pd

def load_dataset(file_path):
    if file_path.endswith('.csv'):
        return pd.read_csv(file_path)
    elif file_path.endswith('.json'):
        return pd.read_json(file_path)
    elif file_path.endswith(('.xlsx', '.xls')):
        return pd.read_excel(file_path)

from crewai import Task
from agents import cleaner_agent, analyst_agent, query_agent

def create_tasks(file_path: str, user_query: str):
    """
    Creates 3 sequential tasks: Cleaning -> Analyzing -> Answering User Query.
    """
    
    # Task 1: Clean file
    clean_task = Task(
        description=f"Clean the input file at '{file_path}' using clean_data_tool and save it as 'cleaned_data.csv'.",
        expected_output="Confirmation of data cleaning and shape metrics.",
        agent=cleaner_agent
    )

    # Task 2: Analyze data
    analyze_task = Task(
        description="Analyze 'cleaned_data.csv' based on the tool's summary and generate key data trends.",
        expected_output="Comprehensive analytical report of the dataset.",
        agent=analyst_agent
    )

    # Task 3: Answer user specific query using 3rd agent
    query_task = Task(
        description=f"Based on the data analysis and summary, provide a direct and accurate answer to the user's specific question: '{user_query}'.",
        expected_output="Precise answer to the user's custom question.",
        agent=query_agent
    )

    return [clean_task, analyze_task, query_task]