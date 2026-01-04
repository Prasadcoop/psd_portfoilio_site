import dotenv from 'dotenv';
import { dbConnection } from '../database/connection.js';
import { About } from '../models/aboutSchema.js';

dotenv.config({ path: './config/config.env' });

const main = async () => {
  try {
    await dbConnection();
    const about = await About.create({
      name: 'Zeeshan (Zeeshu)',
      shortBio: 'Web developer, freelancer. I build MERN applications and admin dashboards.',
      longBio: 'I am a software engineering graduate and focus on building high-quality web applications. I enjoy learning new tech and delivering timely work.',
      resumeLink: 'https://example.com/resume.pdf',
      profileImage: {
        public_id: 'local_test_profile.png',
        url: `http://localhost:${process.env.PORT || 4000}/about/local_test_profile.png`,
      },
    });
    console.log('✅ Created about document:', about);
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating about document:', err.message);
    process.exit(1);
  }
};

main();