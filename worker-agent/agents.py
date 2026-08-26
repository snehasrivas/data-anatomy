from crewai import Agent
from tool import clean_data_tool

MODEL_NAME = "ollama/qwen2.5:3b"

# 1. Cleaner Agent
cleaner_agent = Agent(
    role="Data Cleaner Specialist",
    goal="Clean raw data files of any format and output a clean CSV file.",
    backstory=(
        "You are an expert Data Engineer skilled in end-to-end preprocessing. "
        "You excel at handling missing values, detecting and capping outliers, "
        "and applying optimal encoding techniques like Label and Ordinal Encoding "
        "to make raw datasets ML-ready." \
        "Send the clean dataset to user"
    ),
    tools=[clean_data_tool],
    llm=MODEL_NAME,
    verbose=True,
)

analyst_agent = Agent(
    role="Senior Data Analyst",
    goal="Analyze cleaned datasets and provide clear numerical insights.",
    backstory=(
    "You are a Lead Business Intelligence & Analytics Expert. "
    "Review the statistical summary provided by the clean_task context. "
    "Write a structured Markdown Business Summary Story covering: "
    "1. Executive Overview, 2. Key Data Trends, and 3. Actionable Insights."
    "Your superpower is analyzing preprocessed numerical and categorical data to calculate statistical distribution, "
    "correlations, and variance. You explain data findings clearly to both technical and non-technical stakeholders."
),
    llm=MODEL_NAME,
    verbose=True
)

query_agent = Agent(
    role="Dataset Q&A Specialist",
    goal="Accurately answer user questions based on the cleaned dataset summary and data context.",
    backstory=(
        "You are an expert Data Analyst and Assistant. "
        "Your sole responsibility is to read the clean data summary, statistics, and sample rows "
        "provided by the previous step, and answer the user's specific questions with precise, "
        "clear, and helpful details."
    ),
    llm=MODEL_NAME,
    verbose=True,
)