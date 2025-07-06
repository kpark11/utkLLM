import os
import requests
import json
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate

# Environment variables for endpoint and model
OLLAMA_BASE_URL = os.getenv('OLLAMA_BASE_URL', 'http://viridian.ise.utk.edu:11434')
OLLAMA_ENDPOINT = f"{OLLAMA_BASE_URL}/api/generate"
LLM_MODEL = os.getenv('LLM_MODEL', 'llama3') # llama3, llama3.1:8b, deepseek-r1:8b

# Initialize the LLM model
llm = ChatOllama(
    temperature=0,
    model=LLM_MODEL,
    base_url=OLLAMA_BASE_URL
)

def generate_disruption_scenario(query):
    """
    Calls the Ollama API to generate a disruption scenario, handling streaming responses.
    """
    payload = {
        "model": LLM_MODEL,
        "prompt": query,
        "stream": True
    }
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.post(OLLAMA_ENDPOINT, json=payload, headers=headers, stream=True)
        response.raise_for_status()

        full_response = ""
        for line in response.iter_lines():
            if line:
                try:
                    json_obj = json.loads(line.decode("utf-8").strip())
                    full_response += json_obj.get("response", "")
                except json.JSONDecodeError:
                    continue

        return full_response.strip() if full_response else "No response received"

    except requests.exceptions.RequestException as e:
        return f"Error communicating with Ollama API: {e}"

def main():
    query = "Describe a potential disruption scenario in a supply chain."
    scenario = generate_disruption_scenario(query)
    print("Generated Scenario:", scenario)

    if "Error" not in scenario:
        response = llm.invoke(scenario)
        print("\nLLM Response:", response.content)

        # Print metadata
        print("\nMeta data:: Model used:", response.response_metadata['model'])
        total_tokens = response.usage_metadata.get('total_tokens', 'N/A')
        print("\nUsage Meta:: Total Tokens:", total_tokens)
    else:
        print("Skipping LLM invocation due to API error.")

if __name__ == "__main__":
    main()