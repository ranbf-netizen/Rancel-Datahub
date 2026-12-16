import AiTool from "../AiTool";
export default function Page() {
  return <AiTool title="AI CV Assistant" description="Tell me about your work, studies and skills, and I'll write a professional CV you can download as a PDF." endpoint="/api/cv"
    pdf={{ fileNameField: "name" }}
    fields={[
      { name: "experience", label: "Work experience", type: "textarea", placeholder: "Describe your work experience, e.g. 2 years as a sales assistant at...", primary: true },
      { name: "name", label: "Full name", placeholder: "e.g. Ama Mensah", required: true },
      { name: "contact", label: "Contact (phone / email)", placeholder: "e.g. 024 000 0000", required: true },
      { name: "education", label: "Education", type: "textarea", placeholder: "e.g. BSc Marketing, KNUST, 2023" },
      { name: "skills", label: "Skills", type: "textarea", placeholder: "e.g. customer service, Excel, social media" },
    ]}
    examples={[
      { experience: "2 years as a sales assistant at a phone shop in Kumasi, handled customers and daily cash reports", education: "HND Marketing, Kumasi Technical University", skills: "Customer service, Excel, Twi and English" },
      { experience: "National service as a teaching assistant, then 1 year as an admin officer at a logistics company", education: "BA Economics, University of Ghana", skills: "MS Office, report writing, teamwork" },
    ]} />;
}
