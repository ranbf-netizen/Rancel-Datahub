import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="AI CV Assistant" description="Answer a few questions and get a polished, job-ready CV you can download as a PDF." endpoint="/api/cv"
    pdf={{ fileNameField: "name" }}
    fields={[
      { name: "experience", label: "Work experience", type: "textarea", placeholder: "Your jobs: title, company, dates and what you did, e.g. Sales assistant, Tigo shop Kumasi, 2022-2024, served 50+ customers daily...", primary: true },
      { name: "name", label: "Full name", placeholder: "e.g. Ama Mensah", required: true },
      { name: "contact", label: "Phone and email", placeholder: "e.g. 024 000 0000, ama@email.com", required: true },
      { name: "targetRole", label: "Job you're applying for", placeholder: "e.g. Customer service officer" },
      { name: "location", label: "Location", placeholder: "e.g. Accra, Ghana" },
      { name: "level", label: "Career level", type: "select", options: ["Mid-level", "Entry level", "Student or graduate", "Senior / manager"] },
      { name: "style", label: "CV style", type: "select", options: ["Modern professional", "Classic formal", "Creative"] },
      { name: "education", label: "Education", type: "textarea", placeholder: "e.g. BSc Marketing, KNUST, 2023; WASSCE, Prempeh College, 2018" },
      { name: "skills", label: "Skills", type: "textarea", placeholder: "e.g. customer service, Excel, social media, Twi and English" },
      { name: "achievements", label: "Achievements, certificates, languages (optional)", type: "textarea", placeholder: "e.g. Best sales staff 2023, Google Digital Skills certificate" },
    ]}
    examples={[
      { experience: "Sales assistant at a phone shop in Kumasi, 2022 to 2024. Served customers, handled mobile money and daily cash reports, trained 2 new staff.", targetRole: "Customer service officer", education: "HND Marketing, Kumasi Technical University, 2022", skills: "Customer service, Excel, mobile money, Twi and English" },
      { experience: "National service as a teaching assistant at Accra Academy, 2023-2024. Helped prepare lessons and marked scripts for 3 classes.", targetRole: "Administrative assistant", level: "Student or graduate", education: "BA Economics, University of Ghana, 2023", skills: "MS Office, report writing, teamwork" },
    ]} />;
}
