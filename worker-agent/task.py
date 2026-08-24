from crewai import Task
from agents import cleaner_agent, analyst_agent

def create_tasks(file_path: str):
    clean_task = Task(
        description=f"Clean the input file located at '{file_path}' and save it as 'cleaned_data.csv'.",
        expected_output="Confirmation that data is cleaned with shape metrics.",
        agent=cleaner_agent
    )

    analyze_task = Task(
        description="Read 'cleaned_data.csv' and provide a quick markdown summary of top statistics.",
        expected_output="A concise numerical summary of the dataset.",
        agent=analyst_agent
    )

    return [clean_task, analyze_task]