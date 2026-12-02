/**
 * Enhanced Descriptions for Volunteer Opportunities
 * 
 * This file contains specific, engaging descriptions for each volunteer organization
 * categorized by type and tailored to their unique mission and volunteer roles.
 */

interface OrganizationDescription {
  title: string;
  description: string;
  volunteerRoles: string[];
  impact: string;
  idealVolunteer: string;
}

// Healthcare Organizations
export const HEALTHCARE_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "RWJ University Hospital - New Brunswick": {
    title: "RWJ University Hospital - New Brunswick",
    description: "Join New Jersey's premier academic medical center serving Central New Jersey. As a teen volunteer, you'll support patients and families during critical moments while gaining hands-on healthcare experience in a world-class teaching hospital.",
    volunteerRoles: ["Patient transport and escort services", "Gift shop operations and customer service", "Information desk assistance", "Administrative support", "Special events and community outreach"],
    impact: "Teen volunteers contribute over 5,000 hours annually, directly improving patient experience and supporting medical staff in delivering exceptional care.",
    idealVolunteer: "Compassionate teens interested in healthcare careers who want to make a difference in patients' lives while developing professional skills."
  },
  
  "RWJ University Hospital - Somerset": {
    title: "RWJ University Hospital - Somerset",
    description: "Serve your Somerset County community at this leading regional medical center. Volunteers play a vital role in creating a healing environment while exploring healthcare career paths through meaningful patient interaction.",
    volunteerRoles: ["Patient support and comfort services", "Administrative tasks and data entry", "Transport assistance within hospital", "Visitor services and wayfinding", "Community health program support"],
    impact: "Volunteers help reduce patient anxiety and improve satisfaction scores while freeing up medical staff to focus on clinical care.",
    idealVolunteer: "Reliable and empathetic individuals who thrive in fast-paced environments and want to contribute to community health."
  },

  "Morristown Medical Center": {
    title: "Morristown Medical Center",
    description: "Volunteer at Atlantic Health System's flagship hospital, recognized nationally for clinical excellence. Experience the cutting-edge of medicine while providing compassionate support to patients and families in need.",
    volunteerRoles: ["Information desk and guest services", "Patient care unit support", "Discharge assistance", "Special programs for pediatric patients", "Emergency department administrative help"],
    impact: "Volunteers are essential team members who enhance patient care quality and help maintain the hospital's reputation for excellence.",
    idealVolunteer: "Mature, responsible teens who are interested in medicine and want to gain real-world healthcare experience in a prestigious medical setting."
  },

  "CentraState Medical Center": {
    title: "CentraState Medical Center",
    description: "Make a lasting impact at Monmouth County's leading healthcare provider. Our comprehensive Junior Volunteer Program offers teens unique opportunities to explore healthcare careers while serving patients across multiple specialties.",
    volunteerRoles: ["Junior Volunteer Program (ages 14+)", "Gift shop and customer service", "Patient escort and wheelchair transport", "Administrative support in various departments", "Healthcare Explorers Program", "Pet Therapy Program assistance"],
    impact: "Junior volunteers gain valuable healthcare exposure while contributing to our mission of providing exceptional patient care to over 500,000 community members.",
    idealVolunteer: "Motivated teens considering healthcare careers who want structured mentorship and real hospital experience with comprehensive training."
  }
};

// Library Organizations
export const LIBRARY_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "Morris County Library - Parsippany": {
    title: "Morris County Library - Parsippany",
    description: "Transform lives through literacy at one of New Jersey's most innovative library systems. Help bridge the digital divide, support early childhood development, and foster lifelong learning in a vibrant community setting.",
    volunteerRoles: ["Children's storytime and reading programs", "Tech support for seniors and digital literacy", "Summer reading program coordination", "Homework help and tutoring", "Community event setup and support"],
    impact: "Library volunteers help serve over 50,000 annual visitors, directly supporting literacy initiatives that strengthen our entire community's educational foundation.",
    idealVolunteer: "Patient and creative individuals who love reading, enjoy working with diverse age groups, and want to promote education and literacy."
  },

  "Burlington County Library - Delran": {
    title: "Burlington County Library - Delran",
    description: "Join Burlington County Library System's mission to provide equal access to information and learning opportunities. Our teen volunteers are change agents who help make knowledge accessible to everyone in our diverse community.",
    volunteerRoles: ["Teen Advisory Board participation", "Children's program assistance", "Technology help desk", "Reading buddies for struggling readers", "Community outreach events", "Library material organization"],
    impact: "Teen volunteers help us serve over 40,000 active cardholders, ensuring equitable access to resources that transform lives through learning.",
    idealVolunteer: "Enthusiastic teens who value education, enjoy helping others learn, and want to develop leadership skills while strengthening their community."
  },

  "Old Bridge Public Library": {
    title: "Old Bridge Public Library",
    description: "Power the future of learning in Old Bridge through our dynamic teen volunteering program. From supporting struggling readers to managing cutting-edge technology programs, you'll be at the forefront of 21st-century library services.",
    volunteerRoles: ["Reading buddy program for grades K-5", "Summer reading program leadership", "Technology assistance and training", "Teen program planning and execution", "Community service project coordination"],
    impact: "Teen volunteers help increase summer reading participation by 40% annually and provide critical support for families navigating educational challenges.",
    idealVolunteer: "Responsible students with strong academic skills who want to mentor younger children and develop professional experience in education."
  }
};

// Food Service Organizations
export const FOOD_SERVICE_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "Community FoodBank of New Jersey - Hillside": {
    title: "Community FoodBank of New Jersey - Hillside",
    description: "Fight hunger at New Jersey's largest anti-hunger organization. Every volunteer shift directly translates to meals for families facing food insecurity, making you a vital part of the solution to hunger in our state.",
    volunteerRoles: ["Food sorting and quality inspection", "Mobile food pantry distribution", "Warehouse operations and inventory", "Community outreach and education", "Special event coordination"],
    impact: "Volunteers help distribute over 90 million meals annually to food-insecure individuals across New Jersey, with each volunteer hour providing 15 meals to families in need.",
    idealVolunteer: "Physically active individuals who care about social justice and want to make an immediate, measurable impact on hunger in their community."
  },

  "LunchBreak": {
    title: "LunchBreak",
    description: "Address food insecurity and poverty at Red Bank's innovative social service organization. Beyond just serving meals, you'll connect with community members and help break the cycle of poverty through comprehensive support services.",
    volunteerRoles: ["Meal preparation and service", "Food pantry operations", "FreeStore clothing distribution", "Client services and intake", "Community garden maintenance", "Transportation assistance"],
    impact: "Volunteers serve over 200,000 meals annually while providing dignity and hope to individuals experiencing homelessness and food insecurity.",
    idealVolunteer: "Compassionate individuals who want to address root causes of poverty and build meaningful relationships with people from all walks of life."
  },

  "JBJ Soul Kitchen": {
    title: "JBJ Soul Kitchen",
    description: "Serve with dignity at Jon Bon Jovi's groundbreaking community restaurant where there are no prices on the menu. Help create a space where everyone eats with dignity, regardless of their ability to pay.",
    volunteerRoles: ["Restaurant service and hospitality", "Kitchen prep and cooking assistance", "Community outreach and engagement", "Event coordination and support", "Educational program facilitation"],
    impact: "Volunteers help serve thousands of meals monthly while breaking down barriers and stereotypes about food insecurity, creating community through shared dining experiences.",
    idealVolunteer: "Teens ages 15+ who believe in human dignity, enjoy hospitality, and want to challenge assumptions about hunger and community support."
  }
};

// Animal Welfare Organizations
export const ANIMAL_WELFARE_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "St. Hubert's Animal Welfare Center - Madison": {
    title: "St. Hubert's Animal Welfare Center - Madison",
    description: "Save lives at New Jersey's leading animal welfare organization with over 100 years of compassionate care. Help animals find their forever homes while gaining valuable experience in veterinary care and animal behavior.",
    volunteerRoles: ["Dog walking and exercise programs", "Cat socialization and enrichment", "Animal grooming and basic care", "Adoption event coordination", "Educational program assistance", "Administrative support"],
    impact: "Volunteers help save over 3,000 animals annually, with a 98% save rate that makes St. Hubert's a national leader in no-kill animal welfare.",
    idealVolunteer: "Animal-loving teens who are responsible, patient, and committed to animal welfare. Perfect for those considering veterinary or animal care careers."
  },

  "Monmouth County SPCA": {
    title: "Monmouth County SPCA",
    description: "Advocate for animals who cannot speak for themselves at Monmouth County's primary animal protection organization. Your volunteer work directly improves animal welfare while supporting law enforcement efforts to prevent cruelty.",
    volunteerRoles: ["Animal care and shelter maintenance", "Adoption counseling and matchmaking", "Fundraising event support", "Community education programs", "Transport assistance for rescued animals"],
    impact: "Volunteers support the rescue, rehabilitation, and rehoming of over 2,000 animals annually while helping educate the community about responsible pet ownership.",
    idealVolunteer: "Dedicated animal advocates ages 14+ who want to make a difference in animal welfare and are comfortable with both the joyful and sometimes difficult aspects of rescue work."
  },

  "Bergen County Animal Shelter": {
    title: "Bergen County Animal Shelter",
    description: "Transform the lives of homeless animals at Bergen County's state-of-the-art animal care facility. Experience the reward of helping animals find loving homes while learning about animal behavior and veterinary care.",
    volunteerRoles: ["Daily animal care and enrichment", "Dog walking and socialization", "Cat handling and comfort", "Facility cleaning and maintenance", "Public education and outreach", "Adoption event assistance"],
    impact: "Volunteers help maintain high standards of care for hundreds of animals annually, significantly improving adoption rates through socialization and enrichment activities.",
    idealVolunteer: "Responsible volunteers ages 16+ who love animals and aren't afraid of hard work. Great opportunity for future veterinarians, animal behaviorists, or shelter managers."
  }
};

// Educational and Tutoring Organizations
export const EDUCATIONAL_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "PALS Learning Center - Old Bridge": {
    title: "PALS Learning Center - Old Bridge",
    description: "Empower academic success as a peer tutor at PALS, where high-achieving students help their peers overcome learning challenges. Develop leadership skills while making education more accessible and enjoyable for struggling students.",
    volunteerRoles: ["One-on-one peer tutoring", "Group study session facilitation", "Academic skill development", "Test preparation assistance", "Study strategy coaching", "Learning disability support"],
    impact: "Peer tutors help improve academic performance for over 500 students annually, with 85% showing measurable improvement in targeted subjects.",
    idealVolunteer: "Academically strong students who are patient, encouraging, and passionate about helping peers succeed. Excellent for building teaching and leadership skills."
  },

  "STEAMpark - Teen STEM Mentoring": {
    title: "STEAMpark - Teen STEM Mentoring",
    description: "Lead the next generation of innovators as a teen STEM mentor. Share your passion for science, technology, engineering, arts, and mathematics while developing your own leadership abilities through peer education.",
    volunteerRoles: ["Peer STEM mentoring and tutoring", "Hands-on project facilitation", "Coding and robotics instruction", "Science experiment leadership", "Community outreach programs", "Event planning and coordination"],
    impact: "Teen mentors inspire over 1,000 younger students annually to pursue STEM careers, helping bridge the opportunity gap in technology education.",
    idealVolunteer: "High school students passionate about STEM who want to inspire younger students and develop leadership skills in technology education."
  }
};

// Environmental Organizations
export const ENVIRONMENTAL_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "Clean Ocean Action": {
    title: "Clean Ocean Action",
    description: "Protect New Jersey's coastline and marine ecosystems through hands-on environmental action. Join beach cleanups, water quality monitoring, and advocacy efforts that directly impact ocean health and coastal communities.",
    volunteerRoles: ["Beach cleanup coordination and participation", "Water quality monitoring", "Marine debris data collection", "Environmental education programs", "Community outreach and awareness", "Policy advocacy support"],
    impact: "Volunteers remove over 50,000 pounds of debris from New Jersey beaches annually while advocating for policies that protect our 127-mile coastline.",
    idealVolunteer: "Environmentally conscious teens who want to take direct action on climate change and ocean conservation while developing advocacy and leadership skills."
  },

  "Conserve Wildlife Foundation of New Jersey": {
    title: "Conserve Wildlife Foundation of New Jersey",
    description: "Protect New Jersey's native wildlife and habitats through scientific research and conservation action. Work alongside biologists and conservationists to preserve endangered species and restore natural ecosystems.",
    volunteerRoles: ["Wildlife habitat restoration", "Native species monitoring", "Environmental education programs", "Citizen science data collection", "Conservation outreach events", "Research project assistance"],
    impact: "Volunteers contribute to the protection of over 30 endangered species in New Jersey while helping restore thousands of acres of critical wildlife habitat.",
    idealVolunteer: "Nature enthusiasts who want hands-on experience in wildlife conservation and environmental science, perfect for future careers in biology or environmental protection."
  },

  "Sustainable Jersey Youth Corps": {
    title: "Sustainable Jersey Youth Corps",
    description: "Build a sustainable future for New Jersey through community-based environmental projects. Work on renewable energy, waste reduction, and green infrastructure initiatives that create lasting environmental impact.",
    volunteerRoles: ["Community sustainability projects", "Environmental audit assistance", "Renewable energy education", "Waste reduction program implementation", "Green infrastructure installation", "Climate action advocacy"],
    impact: "Youth Corps members help New Jersey communities reduce carbon emissions and implement sustainable practices that benefit both environment and economy.",
    idealVolunteer: "Environmentally motivated teens ages 14-18 who want to address climate change through practical community action and policy advocacy."
  }
};

// Community Service and Youth Organizations
export const COMMUNITY_SERVICE_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "Jersey Cares - Newark Office": {
    title: "Jersey Cares - Newark Office",
    description: "Address Newark's most pressing community needs through coordinated volunteer action. From education support to environmental projects, you'll work on initiatives that create lasting positive change in New Jersey's largest city.",
    volunteerRoles: ["Community garden development", "Educational program support", "Environmental cleanup projects", "Food security initiatives", "Senior citizen assistance", "Youth mentorship programs"],
    impact: "Jersey Cares mobilizes over 30,000 volunteers annually across New Jersey, creating measurable improvements in education, environment, and community health.",
    idealVolunteer: "Socially conscious individuals who want to address systemic issues and work collaboratively on community solutions across diverse populations."
  },

  "American Red Cross - Northern New Jersey": {
    title: "American Red Cross - Northern New Jersey",
    description: "Respond to emergencies and support families in crisis as part of America's premier disaster relief organization. Gain valuable emergency response skills while providing critical support during your community's most challenging moments.",
    volunteerRoles: ["Disaster relief and emergency response", "Blood drive coordination and support", "Community preparedness education", "Military family support programs", "Health and safety training", "Administrative and logistical support"],
    impact: "Red Cross volunteers help respond to over 200 local emergencies annually in Northern New Jersey, providing shelter, food, and emotional support to affected families.",
    idealVolunteer: "Mature, reliable teens ages 13-17 who want to develop emergency response skills and help families during critical times. Excellent leadership development opportunity."
  },

  "Special Olympics New Jersey": {
    title: "Special Olympics New Jersey",
    description: "Create joy and build inclusive communities through sports with athletes who have intellectual disabilities. Experience the transformative power of sports while developing empathy, leadership, and understanding of disability advocacy.",
    volunteerRoles: ["Sports coaching and training assistance", "Competition event support", "Athlete mentorship and friendship", "Fundraising event coordination", "Community awareness programs", "Equipment and logistics management"],
    impact: "Volunteers support over 26,000 Special Olympics athletes across New Jersey, helping build confidence, skills, and community connections through the power of sports.",
    idealVolunteer: "Patient, encouraging individuals ages 14+ who love sports and want to build meaningful relationships with people of all abilities while promoting inclusion."
  }
};

// Arts and Culture Organizations  
export const ARTS_CULTURE_DESCRIPTIONS: Record<string, OrganizationDescription> = {
  "Paper Mill Playhouse": {
    title: "Paper Mill Playhouse",
    description: "Support America's Regional Theatre at New Jersey's premier performing arts venue. Gain behind-the-scenes experience in professional theater while helping bring world-class productions to diverse audiences.",
    volunteerRoles: ["Usher and guest services", "Box office and administrative support", "Event coordination and hospitality", "Educational program assistance", "Production support and backstage help", "Community outreach programs"],
    impact: "Volunteers help serve over 250,000 annual patrons while supporting educational programs that reach 50,000+ students across New Jersey.",
    idealVolunteer: "Theater enthusiasts ages 16+ who want to learn about professional performing arts while providing excellent customer service in an exciting entertainment environment."
  },

  "Newark Museum of Art": {
    title: "Newark Museum of Art",
    description: "Inspire creativity and cultural understanding at New Jersey's largest museum. Help make art and science accessible to diverse communities while gaining experience in museum operations and arts education.",
    volunteerRoles: ["Gallery tour guide assistance", "Educational program support", "Special exhibition setup", "Community outreach events", "Administrative and clerical tasks", "Visitor services and information"],
    impact: "Museum volunteers help engage over 150,000 annual visitors in transformative arts and science experiences while supporting critical educational programming.",
    idealVolunteer: "Culturally curious teens ages 16+ who enjoy learning and sharing knowledge about art, history, and science with diverse audiences."
  }
};

// Function to get description for any organization
export const getOrganizationDescription = (title: string, categories: string[] = []): OrganizationDescription | null => {
  // Check each category mapping
  const allDescriptions = {
    ...HEALTHCARE_DESCRIPTIONS,
    ...LIBRARY_DESCRIPTIONS,
    ...FOOD_SERVICE_DESCRIPTIONS,
    ...ANIMAL_WELFARE_DESCRIPTIONS,
    ...EDUCATIONAL_DESCRIPTIONS,
    ...ENVIRONMENTAL_DESCRIPTIONS,
    ...COMMUNITY_SERVICE_DESCRIPTIONS,
    ...ARTS_CULTURE_DESCRIPTIONS
  };

  // First try exact match
  if (allDescriptions[title]) {
    return allDescriptions[title];
  }

  // Try partial matches for similar organizations
  for (const [key, desc] of Object.entries(allDescriptions)) {
    if (title.toLowerCase().includes(key.toLowerCase().split(' - ')[0].toLowerCase()) || 
        key.toLowerCase().includes(title.toLowerCase().split(' - ')[0].toLowerCase())) {
      return desc;
    }
  }

  return null;
};

// Generic descriptions by category for organizations not specifically mapped
export const GENERIC_CATEGORY_DESCRIPTIONS: Record<string, Omit<OrganizationDescription, 'title'>> = {
  "Healthcare": {
    description: "Support patients and families at this healthcare facility while gaining valuable experience in the medical field. Help create a healing environment through patient transport, administrative assistance, and community support.",
    volunteerRoles: ["Patient support services", "Administrative assistance", "Information desk help", "Transport and escort services", "Community health programs"],
    impact: "Healthcare volunteers play a crucial role in improving patient experience and supporting medical staff in delivering quality care.",
    idealVolunteer: "Compassionate individuals interested in healthcare who want to make a difference in patients' lives while exploring medical career paths."
  },
  
  "Libraries": {
    description: "Foster literacy and lifelong learning at this community library. Help people of all ages access information, develop digital skills, and participate in educational programs that strengthen our community.",
    volunteerRoles: ["Reading programs and literacy support", "Technology assistance", "Children's program help", "Community event coordination", "Administrative tasks"],
    impact: "Library volunteers help ensure equitable access to information and educational opportunities for community members of all backgrounds.",
    idealVolunteer: "Patient, helpful individuals who value education and enjoy working with diverse age groups to promote literacy and learning."
  },

  "Food Relief": {
    description: "Fight hunger and food insecurity in your community through direct service and support. Help ensure that families have access to nutritious meals while building connections and understanding across different communities.",
    volunteerRoles: ["Food distribution and service", "Meal preparation assistance", "Client services and support", "Community outreach", "Administrative help"],
    impact: "Food service volunteers directly address hunger while helping build stronger, more connected communities.",
    idealVolunteer: "Compassionate individuals who want to address food insecurity and build meaningful relationships with community members from all backgrounds."
  },

  "Animal Welfare": {
    description: "Advocate for animals in need while helping them find loving homes. Provide direct care, socialization, and support that improves animal welfare and increases adoption success rates.",
    volunteerRoles: ["Animal care and enrichment", "Adoption support and counseling", "Facility maintenance", "Community education", "Event coordination"],
    impact: "Animal welfare volunteers directly improve the lives of homeless and rescued animals while educating the community about responsible pet ownership.",
    idealVolunteer: "Animal lovers who are responsible and committed to animal welfare, perfect for those considering careers in veterinary care or animal services."
  }
};

export default {
  getOrganizationDescription,
  HEALTHCARE_DESCRIPTIONS,
  LIBRARY_DESCRIPTIONS,
  FOOD_SERVICE_DESCRIPTIONS,
  ANIMAL_WELFARE_DESCRIPTIONS,
  EDUCATIONAL_DESCRIPTIONS,
  ENVIRONMENTAL_DESCRIPTIONS,
  COMMUNITY_SERVICE_DESCRIPTIONS,
  ARTS_CULTURE_DESCRIPTIONS,
  GENERIC_CATEGORY_DESCRIPTIONS
};