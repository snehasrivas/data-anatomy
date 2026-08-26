import os
import shutil
from typing import Optional
from fastapi import FastAPI, HTTPException, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from crewai import Crew, Process
from agents import cleaner_agent, analyst_agent, query_agent
from task import create_tasks

os.environ["OPENAI_API_KEY"] = "NA"

app = FastAPI(title="Multi-Format Agent Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = os.path.abspath("./uploaded_files")
os.makedirs(UPLOAD_DIR, exist_ok=True)

@app.post("/api/chat")
async def chat_with_data(
    user_query: str = Form(...),
    file: Optional[UploadFile] = File(None)
):
    try:
        query_clean = user_query.strip()
        file_path_str = ""

        if file and file.filename:
            file_path = os.path.join(UPLOAD_DIR, file.filename)
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            file_path_str = os.path.abspath(file_path)

        # Create tasks using 3 agents pipeline from task.py
        tasks_list = create_tasks(file_path_str, query_clean)

        data_crew = Crew(
            agents=[cleaner_agent, analyst_agent, query_agent],
            tasks=tasks_list,
            process=Process.sequential,
            verbose=True
        )

        result = await data_crew.kickoff_async()
        raw_text = getattr(result, 'raw', str(result))

        # Cute & Structured Presentation Format
        formatted_response = f"""### 🤖 Multi-Agent Data Platform Report

{raw_text}

---
💡 *Tip: Aap upar diye gaye button se apna cleaned dataset download kar sakte hain!*"""

        # Check for generated file in uploaded_files
        cleaned_path = os.path.join(UPLOAD_DIR, "cleaned_data.csv")
        download_name = "cleaned_data.csv" if os.path.exists(cleaned_path) else None

        return {
            "status": "success", 
            "response": formatted_response,
            "download_filename": download_name
        }

    except Exception as e:
        print(f"Crew Execution Error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/download/{filename}")
async def download_file(filename: str):
    file_path = os.path.join(UPLOAD_DIR, filename)
    if os.path.exists(file_path):
        return FileResponse(path=file_path, filename=filename, media_type='text/csv')
    raise HTTPException(status_code=404, detail="File not found")