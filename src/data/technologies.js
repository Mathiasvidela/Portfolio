import { FaJava } from 'react-icons/fa';
import { Database } from 'lucide-react';
import { SiSpringboot, SiMongodb, SiHibernate, SiDocker, SiGit, SiGithub, SiPostman, SiReact, SiJavascript, SiHtml5, SiCss3, SiFigma } from 'react-icons/si';

export const technologyGroups = [
    ['Backend', [['Java', FaJava], ['Spring Boot', SiSpringboot], ['SQL', Database], ['MongoDB', SiMongodb], ['JPA', SiHibernate]]],
    ['DevOps & Tools', [['Docker', SiDocker], ['Git', SiGit], ['GitHub', SiGithub], ['Postman', SiPostman]]],
    ['Frontend & Design', [['React', SiReact], ['JavaScript', SiJavascript], ['HTML', SiHtml5], ['CSS', SiCss3], ['Figma', SiFigma]]],
];
