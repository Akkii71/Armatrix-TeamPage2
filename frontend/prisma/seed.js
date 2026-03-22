const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const db = {
    "001": {"id": "001", "name": "Vishrant Dave", "ini": "VD", "role": "Co-Founder & CEO", "bio": "IIT Kanpur aerospace & materials engineer. Leads vision and strategy — building hyper-redundant robotic arms that access confined, hazardous industrial spaces no conventional arm can reach.", "tags": ["Co-Founder", "CEO", "IIT Kanpur"], "li": "https://www.linkedin.com/in/vishrant-dave/"},
    "002": {"id": "002", "name": "Prateesh Awasthi", "ini": "PA", "role": "Co-Founder", "bio": "IIT Kanpur engineer and co-founder. Part of the founding trio who built Armatrix from a hostel room at IITK into a $2.1M-backed deep-tech robotics startup.", "tags": ["Co-Founder", "IIT Kanpur", "Systems"], "li": "https://www.linkedin.com/in/prateesh-awasthi-4a5215109/"},
    "003": {"id": "003", "name": "Ayush Ranjan", "ini": "AR", "role": "Co-Founder", "bio": "IIT Kanpur · MITACS Research Scholar at University of Alberta · Supply Chain intern at P&G · Team Captain ERA IITK. Bridges deep robotics research with operational expertise.", "tags": ["Co-Founder", "MITACS UAlberta", "ERA IITK"], "li": "https://www.linkedin.com/in/ayranjan/"},
    "004": {"id": "004", "name": "Pulkit Sinha", "ini": "PS", "role": "Founding Engineer", "bio": "Founding engineer at Armatrix, shaping core systems from the ground up. Works at the intersection of mechanical and software to build robots that operate reliably in demanding environments.", "tags": ["Founding Engineer", "Robotics", "Systems"], "li": "https://in.linkedin.com/in/pulkit-sinha-803907200"},
    "005": {"id": "005", "name": "Anushtup Nandy", "ini": "AN", "role": "Founding Engineer — Robotics", "bio": "Columbia University · BITS Pilani · CMU Research Intern under Howie Choset. Expert in multi-agent path planning, bio-inspired robotics, underwater propulsion, and controls.", "tags": ["Columbia Robotics", "BITS Pilani", "CMU"], "li": "https://www.linkedin.com/in/anushtup-nandy/"},
    "006": {"id": "006", "name": "Shashank Singh Tomar", "ini": "SS", "role": "Mechatronics Engineer", "bio": "IIT Kanpur mechatronics engineer with industry experience from a GMET internship at Jaguar Land Rover India. Integrates mechanical, electrical, and software into the Armatrix platform.", "tags": ["Mechatronics", "JLR India", "IIT Kanpur"], "li": "https://www.linkedin.com/in/shashank-singh-tomar-773834234/"},
    "007": {"id": "007", "name": "Akshat Khandelwal", "ini": "AK", "role": "Head of Operations", "bio": "Runs operations at Armatrix — bridging engineering output with business execution as the company scales from R&D to real industrial deployments.", "tags": ["Head of Ops", "Operations", "Execution"], "li": "https://www.linkedin.com/search/results/all/?keywords=Akshat+Khandelwal+Armatrix"},
    "008": {"id": "008", "name": "Sounak Senapati", "ini": "SN", "role": "Chief of Staff", "bio": "KiiT University · Legal Counsel IP background at Tresa Motors. Brings a sharp mix of legal, ops, and strategy as Chief of Staff — keeping everything moving as the team scales.", "tags": ["Chief of Staff", "Legal IP", "Operations"], "li": "https://www.linkedin.com/in/sounak-senapati-8442a7174/"}
};

async function main() {
  console.log('Start seeding...');
  for (const [key, t] of Object.entries(db)) {
    const member = await prisma.teamMember.upsert({
      where: { id: t.id },
      update: {},
      create: {
        id: t.id,
        name: t.name,
        ini: t.ini,
        role: t.role,
        bio: t.bio,
        tags: t.tags,
        li: t.li,
      },
    });
    console.log(`Created/updated member with id: ${member.id}`);
  }
  console.log('Seeding finished.');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
