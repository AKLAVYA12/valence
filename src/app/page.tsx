import WorkloadForm from "@/Components/WorkloadForm"

export default function Home() {
  return (
    <main>
      <h1>VALENCE</h1>
      <p>Know where your AI money goes.</p>

      <h2>Analyze your AI costs</h2>
      <p>
        Understand your current LLM spending and discover
        potential savings.
      </p>
      <WorkloadForm/>
      <button>Start Analysis</button>
    </main>
  );
}