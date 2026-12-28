export const PERSON = {
  name: 'Atiq Ur Rehman',
  location: 'Multan, Pakistan',
  email: 'atiqurrehmancs786@gmail.com',
  phoneDisplay: '+92 307 5839714',
  phoneHref: 'tel:+923075839714',
  linkedin: 'https://www.linkedin.com/in/atiq-ur-rehman-86b1b8334',
};

export const MODES = {
  cyber: {
    id: 'cyber',
    label: 'Cyber Security',
    hash: '#cyber-security',
    role: 'Red Team / VAPT — Cyber Security',
    headline: 'I find the holes before attackers do.',
    objective:
      'Cybersecurity student (BS, 3.78 CGPA) with CEH certification and CCNA-level networking training. Hands-on experience in penetration testing, vulnerability assessment, reconnaissance and network scanning from Red Team (VAPT) and Ethical Hacking internships, using Kali Linux, Nmap, Wireshark and Metasploit in virtual labs. Committed to ethical hacking practices in authorized environments, and eager to grow in security monitoring and incident analysis.',
    cta: 'Hire me for security testing',
    cv: '/cv/Atiq-Ur-Rehman-CV-Cyber-Security.pdf',
    cvLabel: 'Download Cyber Security CV',
    contactTopic: 'Internship',
    contactHint: 'Tell me about the security role, internship or assessment you have in mind.',
    sceneTitle: 'Engagement map — attack surface',
    nodes: ['RECON', 'NMAP SCAN', 'OSINT', 'BURP SUITE', 'METASPLOIT', 'VAPT REPORT', 'TARGET NET'],
  },
  network: {
    id: 'network',
    label: 'Network Operations',
    hash: '#network-operations',
    role: 'Network Operations — NOC / TAC',
    headline: 'I keep networks up, monitored and fixed fast.',
    objective:
      'Detail-oriented Cyber Security student with CCNA training in routing, switching and network troubleshooting. Hands-on lab experience with VLANs, OSPF and firewalls (pfSense/OPNsense), plus security awareness from Red Team and Ethical Hacking internships. A fast learner, comfortable with shift work, and committed to quick incident response and reliable network uptime.',
    cta: 'Hire me for network operations',
    cv: '/cv/Atiq-Ur-Rehman-CV-Network-Operations.pdf',
    cvLabel: 'Download Network Operations CV',
    contactTopic: 'Job opportunity',
    contactHint: 'Tell me about the NOC/TAC or network role and the shift pattern.',
    sceneTitle: 'Topology map — managed network',
    nodes: ['ROUTER', 'SWITCH', 'OSPF', 'VLANs', 'LibreNMS', 'RADIUS', 'FIREWALL'],
  },
};

export const SKILL_GROUPS = [
  {
    id: 'vapt',
    label: 'Penetration Testing & Assessment',
    mode: 'cyber',
    skills: ['Penetration Testing (VAPT)', 'Vulnerability Assessment', 'Reconnaissance', 'Network Scanning', 'OSINT', 'Security Testing'],
  },
  {
    id: 'tools',
    label: 'Security Tools',
    mode: 'cyber',
    skills: ['Nmap', 'Wireshark', 'Metasploit', 'Burp Suite', 'Recon-ng', 'Maltego', 'Hydra', 'John the Ripper'],
  },
  {
    id: 'networking',
    label: 'Networking',
    mode: 'network',
    skills: ['CCNA Fundamentals', 'TCP/IP', 'Routing & Switching', 'Subnetting', 'OSPF', 'VLANs', 'DNS', 'DHCP', 'Ports & Protocols', 'RADIUS'],
  },
  {
    id: 'operations',
    label: 'Monitoring & Operations',
    mode: 'network',
    skills: ['LibreNMS', 'Network Monitoring (NMS)', 'Network Troubleshooting', 'Incident Response & Escalation'],
  },
  {
    id: 'labs',
    label: 'Operating Systems & Labs',
    mode: 'both',
    skills: ['Kali Linux', 'Ubuntu', 'VMware', 'pfSense Firewall', 'OPNsense Firewall', 'Virtual Network Labs'],
  },
];

export const EXPERIENCE = [
  {
    org: 'ITSOLERA (Pvt) Limited',
    place: 'Islamabad',
    role: 'Red Team Intern (VAPT)',
    period: 'Jan 2026 – Apr 2026',
    mode: 'cyber',
    points: [
      'Conducted network vulnerability assessments and penetration testing.',
      'Gained practical exposure to security testing methodologies and tool development.',
    ],
  },
  {
    org: 'Tech-Biz Security (Pvt) Ltd',
    place: 'Multan',
    role: 'Ethical Hacking Intern',
    period: 'Jul 2026 – Aug 2026',
    mode: 'cyber',
    points: [
      'Performed network scanning, reconnaissance and vulnerability assessment.',
      'Worked in Linux environments and virtual network labs.',
    ],
  },
];

export const CERTS = [
  {
    name: 'Certified Ethical Hacker (CEH)',
    issuer: 'EC-Council',
    detail: 'Credential ID: ECC3264957081. Ethical hacking, penetration testing, vulnerability assessment, reconnaissance and OSINT methodologies.',
    mode: 'cyber',
  },
  {
    name: 'CCNA Trained',
    issuer: 'Cisco Networking Concepts',
    detail: 'Networking fundamentals, subnetting, routing, switching and network security concepts.',
    mode: 'network',
  },
  {
    name: 'Network Career Launch Program',
    issuer: 'Instacom (Pvt) Ltd',
    detail: 'Switching, NMS, RADIUS, network architecture, troubleshooting and real-world hands-on practice.',
    mode: 'network',
  },
  {
    name: 'Pre-Security',
    issuer: 'TryHackMe',
    detail: 'Foundational cybersecurity: networking, operating systems, web technologies and introductory penetration testing.',
    mode: 'cyber',
  },
  {
    name: 'Certificate of Participation — Ignite Hackathon',
    issuer: 'Ignite',
    detail: 'Cybersecurity workshops (2024 & 2026) and hands-on Red and Blue Team activities.',
    mode: 'both',
  },
];

export const EDUCATION = {
  school: 'Emerson University Multan (EUM)',
  degree: 'BS Cyber Security — 7th Semester (Final Year)',
  period: 'Sep 2023 – Sep 2027',
  cgpa: '3.78',
};
