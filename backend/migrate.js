const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config({ path: __dirname + "/.env" });

const User = require("./models/User");
const Assessment = require("./models/Assessment");
const Treatment = require("./models/Treatment");

/**
 * Migrates and seeds the database with initial sample data for PixelTherapy.
 * @param {string} [customMongoUri] - Optional MongoDB connection URI.
 * @returns {Promise<Object>} Summary of created/updated records.
 */
async function migrateDatabase(customMongoUri) {
    const mongoURI = customMongoUri || process.env.MONGO_URI || "mongodb://127.0.0.1:27017/pixeltherapy";
    console.log(`[Migration] Connecting to MongoDB at ${mongoURI}...`);

    const isAlreadyConnected = mongoose.connection.readyState === 1;
    if (!isAlreadyConnected) {
        await mongoose.connect(mongoURI);
        console.log("[Migration] MongoDB connection established.");
    }

    try {
        console.log("[Migration] Cleaning up existing sample records...");
        const existingDemoUser = await User.findOne({ username: "demo_user" });
        if (existingDemoUser) {
            await Assessment.deleteMany({ userId: existingDemoUser._id });
            await Treatment.deleteMany({ userId: existingDemoUser._id.toString() });
            await User.deleteOne({ _id: existingDemoUser._id });
        }

        const existingTestUser = await User.findOne({ username: "testuser" });
        if (existingTestUser) {
            await Assessment.deleteMany({ userId: existingTestUser._id });
            await Treatment.deleteMany({ userId: existingTestUser._id.toString() });
            await User.deleteOne({ _id: existingTestUser._id });
        }

        console.log("[Migration] Seeding sample users...");
        const demoPasswordHash = await bcrypt.hash("password123", 10);
        const demoUser = await User.create({
            username: "demo_user",
            password: demoPasswordHash,
        });

        const testPasswordHash = await bcrypt.hash("password123", 10);
        const testUser = await User.create({
            username: "testuser",
            password: testPasswordHash,
        });

        console.log(`[Migration] Created users: ${demoUser.username} (ID: ${demoUser._id}), ${testUser.username}`);

        console.log("[Migration] Seeding sample assessments for demo_user...");
        const demoAssessment = await Assessment.create({
            userId: demoUser._id,
            result: {
                responses: {
                    q1: 4,
                    q2: 3,
                    q3: 5,
                    q4: 2,
                    q5: 4,
                },
                results: [
                    {
                        illness: "Anxiety",
                        value: 65,
                        description: "Moderate anxiety symptoms identified with tension and racing thoughts.",
                        characteristics: ["restlessness", "worry", "difficulty concentrating"],
                    },
                    {
                        illness: "Stress",
                        value: 75,
                        description: "Elevated perceived stress and occupational fatigue.",
                        characteristics: ["muscle tension", "sleep irregularity"],
                    },
                    {
                        illness: "Depression",
                        value: 35,
                        description: "Mild depressive symptoms, mostly related to temporary burn-out.",
                        characteristics: ["low energy", "intermittent sadness"],
                    },
                ],
                conversation: [
                    { sender: "therapist", text: "Welcome to PixelTherapy! How are you feeling today?" },
                    { sender: "user", text: "I have been feeling overwhelmed by recent deadlines." },
                    { sender: "therapist", text: "Let us try a progressive relaxation session." },
                ],
                finalTreatmentPlan: "Daily 10-minute mindfulness grounding exercises and scheduled evening wind-down routine.",
                timestamp: new Date(),
            },
            conclusion: {
                mentalTestDate: new Date(),
                summary: "Baseline mental health assessment indicates manageable mild-to-moderate anxiety and stress.",
                advice: "Incorporate regular micro-breaks during work and engage in relaxing interactive therapy games.",
                feedback: "Good self-awareness and receptiveness to cognitive behavioral techniques.",
                catchyThought: "Small steps each day lead to monumental peace of mind.",
            },
            createdAt: new Date(),
        });

        console.log("[Migration] Seeding sample treatment conclusions for demo_user...");
        const demoTreatmentAnxiety = await Treatment.create({
            userId: demoUser._id.toString(),
            illness: "Anxiety",
            severity: 65,
            conclusion: "Successfully completed CBT grounding session. Reported a 40% reduction in immediate tension.",
            timestamp: new Date(),
        });

        const summary = {
            usersCreated: [
                { username: demoUser.username, password: "password123" },
                { username: testUser.username, password: "password123" },
            ],
            assessmentsCreated: 1,
            treatmentsCreated: 1,
            details: {
                demoUserId: demoUser._id.toString(),
                assessmentId: demoAssessment._id.toString(),
                treatmentId: demoTreatmentAnxiety._id.toString(),
            },
        };

        console.log("[Migration] Database migration completed successfully!");
        console.log("[Migration] Summary:", JSON.stringify(summary, null, 2));

        return summary;
    } catch (error) {
        console.error("[Migration] Error during migration:", error);
        throw error;
    } finally {
        if (!isAlreadyConnected) {
            await mongoose.disconnect();
            console.log("[Migration] MongoDB connection closed.");
        }
    }
}

// Allow CLI execution: `node migrate.js`
if (require.main === module) {
    migrateDatabase()
        .then(() => {
            console.log("[Migration] Done.");
            process.exit(0);
        })
        .catch((err) => {
            console.error("[Migration] Failed:", err);
            process.exit(1);
        });
}

module.exports = { migrateDatabase };
