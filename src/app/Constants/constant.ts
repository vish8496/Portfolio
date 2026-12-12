import { college } from "../Models/college";
import { experience } from "../Models/experience";
import { Project } from "../Models/Project";
import { Service } from "../Models/Service";
import { skills } from "../Models/skills";

export class constant {
  public static fullName: string = "Vishal E";
  public static personalEmail: string = "vishalsmg97@gmail.com";
  public static dob: "07/23/1997";
  public static location: string = "Karnataka, India";
  public static summary: string = `  I'm a software engineer and developer with experience in various technologies such as Angular, .Net Core, Python, and SQL Server.
  I have worked on a range of projects, including a healthcare website, a file system project using blockchain technology, an interactive job platform, and an online storage system using blockchain technology.
  I have worked on both the front-end and back-end of these projects and have experience designing web pages, creating extensions, and developing windows applications.`


  public static services: Service[] = [
    {
      title: "Web Development",
      icon: "bi bi-display-fill",
      information: "I Use Angular, Javascript, HTML and CSS for web development. I also have knowledge on ReactJs.",

    },
    {
      title: "Back-end Developement",
      icon: "bi bi-gear-fill",
      information: "I Use .Net Core and .Net FrameWork for back-end development. I have also worked on Python.",
    },
    {
      title: "Database",
      icon: "bi bi-database-fill-gear",
      information: "I Use MSSQL for database.",
    },
    {
      title: "Azure DevOps",
      icon: "bi bi-microsoft",
      information: "I Use Azure for git repositories and CI & CD pipelines.",
    },
  ];

  public static colleges: college[] = [
    {
      name: "DVS Independent",
      course: "PCMB",
      date: "2013 - 2015"
    },
    {
      name: "PESITM",
      course: "Computer Science",
      date: "2015 - 2019"
    }
  ];

  public static experience: experience[] = [
    {
      company: "Srichid Technologies",
      date: "july/2019 - dec/2021",
      designation: "Software Developer"
    },
    {
      company: "Collabera Technologies",
      date: "jan/2022 - sep/2022",
      designation: "Software Engineer"
    },
    {
      company: "Optum",
      date: "oct/2022 - mar/2024",
      designation: "Software Engineer"
    },
    {
      company: "Optum",
      date: "apr/2024 - present",
      designation: "Senior Software Engineer"
    }
  ];

  public static skills: skills[] = [
    {
      skill: "Web Development",
      percentage: "80"
    },
    {
      skill: "Angular",
      percentage: "85"
    },
    {
      skill: "HTML/CSS",
      percentage: "90"
    },
    {
      skill: "Javasript/Typescript",
      percentage: "80"
    },
    {
      skill: ".Net Core/Framwork",
      percentage: "75"
    },
    {
      skill: "React Js",
      percentage: "50"
    },
  ];

  public static projects: Project[] = [
{
  name:"BlocDrive",
  category: "Blockchain · Cloud Storage",
  description: "Online storage on blockchain: store, restore, share and organise files, with built-in chat and object requests.",
  mainImage: "assets/Blocdrive/Blocdrive1.png",
  Images: ["assets/Blocdrive/Blocdrive1.png",
  "assets/Blocdrive/Blocdrive2.png",
  "assets/Blocdrive/Blocdrive3.png",
  "assets/Blocdrive/Blocdrive4.png",
  "assets/Blocdrive/Blocdrive5.png"
]
},
{
  name:"Job Zone",
  category: "Careers Platform",
  description: "An interactive job platform that connects job seekers with recruiters.",
  mainImage: "assets/Jobzone/Jobzone.png",
  Images: ["assets/Jobzone/Jobzone.png"]
},
{
  name:"Srichid Academy",
  category: "E-Learning",
  description: "A learning portal built around transforming careers through knowledge and learning.",
  mainImage: "assets/Academy/Academy1.png",
  Images: ["assets/Academy/Academy1.png",
  "assets/Academy/Academy2.png",
  "assets/Academy/Academy3.png",
]
},
{
  name:"Haspit",
  category: "Web Platform",
  description: "A product website focused on protecting personal information and activity from cyber-attacks and theft.",
  mainImage: "assets/Haspit/Haspit1.png",
  Images: ["assets/Haspit/Haspit1.png",
  "assets/Haspit/Haspit2.png",
  "assets/Haspit/Haspit3.png",
  "assets/Haspit/Haspit4.png",
  "assets/Haspit/Haspit5.png",
]
},
  ];

  public static getAge() {
    var date = new Date("07/23/1997");
    var month_diff = Date.now() - date.getTime();
    var age_dt = new Date(month_diff);
    var year = age_dt.getUTCFullYear();
    var age = Math.abs(year - 1970);
    return age.toString();
  }
}
