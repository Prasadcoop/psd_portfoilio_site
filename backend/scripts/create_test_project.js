import dotenv from 'dotenv';
import { dbConnection } from '../database/connection.js';
import { Project } from '../models/projectSchema.js';

dotenv.config({ path: './config/config.env' });

const main = async () => {
  try {
    await dbConnection();
    const project = await Project.create({
      title: 'Test Project (script)',
      description: 'Created by create_test_project.js for verification',
      gitRepoLink: 'https://github.com/test/repo',
      projectLink: 'https://example.com/demo',
      technologies: 'React,Node',
      stack: 'Mern',
      deployed: 'Yes',
      projectBanner: {
        public_id: 'local_test_banner.png',
        url: `http://localhost:${process.env.PORT || 4000}/projects/local_test_banner.png`,
      },
    });
    console.log('✅ Created project:', project);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating test project:', err.message);
    process.exit(1);
  }
};

main();