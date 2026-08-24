import os
from crewai import Crew, Process, Task
from agents import cleaner_agent, analyst_agent
from task import create_tasks

# --- FILE PATH INPUT ---
file_path = input("\nDrop your dataset: ").strip().strip('"' + "'")

if not os.path.exists(file_path):
    print(f"❌ File '{file_path}' not found")
    exit()

# Tasks destructuring
clean_task, analysis_task = create_tasks(file_path)

# --- PHASE 1: Data Cleaning ---
print("\n[Step 1] Starting Data Cleaning...")
cleaning_crew = Crew(
    agents=[cleaner_agent],
    tasks=[clean_task],
    process=Process.sequential
)

cleaning_crew.kickoff()
print("\n✅ Cleaning Complete! File saved as 'cleaned_data.csv'.")

# --- USER CONFIRMATION ---
user_choice = input("\nWant Analysis? (y/n): ").strip().lower()

# --- PHASE 2: Conditional Data Analysis & Q&A Chat Loop ---
if user_choice in ['y', 'yes']:
    print("\n[Step 2] Starting Data Analysis...")
    analysis_crew = Crew(
        agents=[analyst_agent],
        tasks=[analysis_task],
        process=Process.sequential
    )
    analysis_crew.kickoff()
    print("\n✅ Analysis Report Complete!")
    
    # --- PHASE 3: Interactive Q&A Chat Loop ---
    print("\n" + "="*50)
    print("💬 Data Chat Session Started! (Type 'exit' or 'quit' to end)")
    print("="*50)
    
    while True:
        user_query = input("\nAapka Sawal: ").strip()
        
        if user_query.lower() in ['exit', 'quit', 'no', 'n']:
            print("\n👋 Chat Session Ended. Thanks for coming ")
            break
            
        if not user_query:
            continue
            
        # Dynamic query task for Analyst Agent
        query_task = Task(
            description=(
                f"The user is asking a specific question about the dataset: '{user_query}'. "
                "Review the context from clean_task and answer accurately, clearly, and concisely "
                "using the exact column names and actual data stats."
            ),
            expected_output="A direct, accurate answer to the user's question.",
            agent=analyst_agent,
            context=[clean_task]
        )
        
        query_crew = Crew(
            agents=[analyst_agent],
            tasks=[query_task],
            process=Process.sequential
        )
        
        print("\nThinking...")
        response = query_crew.kickoff()
        print(f"\n🤖 Respnse:\n{response}")

else:
    print("\nData Analysis skipped. Aapka process yahin finish hota hai.")