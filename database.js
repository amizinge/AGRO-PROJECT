// Database Integration for West African Agricultural Support Platform
// MongoDB Integration and Data Management

class WASAMSASDatabase {
    constructor() {
        this.dbName = 'wasamsas_platform';
        this.usersCollection = 'users';
        this.applicationsCollection = 'applications';
        this.grantsCollection = 'grants';
        this.paymentsCollection = 'payments';
        this.kycCollection = 'kyc_verifications';
        
        // Initialize local storage for demo purposes
        this.initializeLocalStorage();
    }
    
    initializeLocalStorage() {
        // Initialize collections if they don't exist
        const collections = [
            this.usersCollection,
            this.applicationsCollection,
            this.grantsCollection,
            this.paymentsCollection,
            this.kycCollection
        ];
        
        collections.forEach(collection => {
            if (!localStorage.getItem(collection)) {
                localStorage.setItem(collection, JSON.stringify([]));
            }
        });
        
        // Initialize sample grants data
        this.initializeSampleData();
    }
    
    initializeSampleData() {
        const grants = this.getCollection(this.grantsCollection);
        if (grants.length === 0) {
            const sampleGrants = [
                {
                    id: 'livestock-001',
                    name: 'Livestock Farming Grant',
                    category: 'livestock',
                    description: 'Comprehensive support for cattle, poultry, and small ruminant farming operations',
                    fundingRange: { min: 10000, max: 50000 },
                    processingTime: '30-45 days',
                    successRate: 78,
                    applicationFee: 50,
                    requirements: [
                        'Minimum 2 years farming experience',
                        'Valid farm registration',
                        'Business plan submission',
                        'Site inspection report'
                    ],
                    createdAt: new Date('2024-01-01'),
                    expiresAt: new Date('2024-12-31')
                },
                {
                    id: 'crops-001',
                    name: 'Crop Cultivation Grant',
                    category: 'crops',
                    description: 'Support for rice, maize, cassava, and vegetable farming with modern equipment',
                    fundingRange: { min: 15000, max: 75000 },
                    processingTime: '25-40 days',
                    successRate: 82,
                    applicationFee: 75,
                    requirements: [
                        'Minimum 1 hectare of land',
                        'Proof of land ownership or lease',
                        'Agricultural training certificate',
                        'Environmental impact assessment'
                    ],
                    createdAt: new Date('2024-01-01'),
                    expiresAt: new Date('2024-12-31')
                },
                {
                    id: 'fish-001',
                    name: 'Fish Farming Grant',
                    category: 'fish',
                    description: 'Specialized funding for tilapia and catfish farming operations',
                    fundingRange: { min: 20000, max: 60000 },
                    processingTime: '35-50 days',
                    successRate: 71,
                    applicationFee: 60,
                    requirements: [
                        'Water quality assessment',
                        'Pond construction plan',
                        'Aquaculture training',
                        'Environmental compliance'
                    ],
                    createdAt: new Date('2024-01-01'),
                    expiresAt: new Date('2024-12-31')
                }
            ];
            
            this.insertMany(this.grantsCollection, sampleGrants);
        }
    }
    
    // Collection Operations
    getCollection(collectionName) {
        const data = localStorage.getItem(collectionName);
        return data ? JSON.parse(data) : [];
    }
    
    saveCollection(collectionName, data) {
        localStorage.setItem(collectionName, JSON.stringify(data));
    }
    
    insertOne(collectionName, document) {
        const collection = this.getCollection(collectionName);
        document._id = this.generateId();
        document.createdAt = new Date();
        document.updatedAt = new Date();
        collection.push(document);
        this.saveCollection(collectionName, collection);
        return document;
    }
    
    insertMany(collectionName, documents) {
        const collection = this.getCollection(collectionName);
        documents.forEach(doc => {
            doc._id = this.generateId();
            doc.createdAt = new Date();
            doc.updatedAt = new Date();
            collection.push(doc);
        });
        this.saveCollection(collectionName, collection);
        return documents;
    }
    
    findOne(collectionName, query) {
        const collection = this.getCollection(collectionName);
        return collection.find(doc => this.matchesQuery(doc, query)) || null;
    }
    
    find(collectionName, query = {}) {
        const collection = this.getCollection(collectionName);
        return collection.filter(doc => this.matchesQuery(doc, query));
    }
    
    updateOne(collectionName, query, update) {
        const collection = this.getCollection(collectionName);
        const index = collection.findIndex(doc => this.matchesQuery(doc, query));
        
        if (index !== -1) {
            Object.assign(collection[index], update);
            collection[index].updatedAt = new Date();
            this.saveCollection(collectionName, collection);
            return collection[index];
        }
        return null;
    }
    
    deleteOne(collectionName, query) {
        const collection = this.getCollection(collectionName);
        const index = collection.findIndex(doc => this.matchesQuery(doc, query));
        
        if (index !== -1) {
            const deleted = collection.splice(index, 1)[0];
            this.saveCollection(collectionName, collection);
            return deleted;
        }
        return null;
    }
    
    // Utility Methods
    generateId() {
        return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
    
    matchesQuery(doc, query) {
        return Object.keys(query).every(key => {
            if (typeof query[key] === 'object' && query[key] !== null) {
                return this.matchesQuery(doc[key], query[key]);
            }
            return doc[key] === query[key];
        });
    }
    
    // User Management
    createUser(userData) {
        const user = {
            email: userData.email,
            firstName: userData.firstName,
            lastName: userData.lastName,
            phoneNumber: userData.phoneNumber,
            countryCode: userData.countryCode,
            dateOfBirth: userData.dateOfBirth,
            gender: userData.gender,
            password: this.hashPassword(userData.password), // In production, never store plain passwords
            isVerified: false,
            role: 'farmer',
            status: 'active'
        };
        
        return this.insertOne(this.usersCollection, user);
    }
    
    findUserByEmail(email) {
        return this.findOne(this.usersCollection, { email });
    }
    
    updateUserProfile(userId, profileData) {
        return this.updateOne(this.usersCollection, { _id: userId }, profileData);
    }
    
    // Application Management
    createApplication(applicationData) {
        const application = {
            userId: applicationData.userId,
            grantId: applicationData.grantId,
            grantType: applicationData.grantType,
            status: 'pending',
            stage: 'application_submitted',
            fundingAmount: applicationData.fundingAmount,
            farmDetails: applicationData.farmDetails,
            businessPlan: applicationData.businessPlan,
            documents: applicationData.documents || [],
            reviewStatus: 'pending',
            paymentStatus: 'pending',
            kycStatus: 'pending'
        };
        
        return this.insertOne(this.applicationsCollection, application);
    }
    
    getUserApplications(userId) {
        return this.find(this.applicationsCollection, { userId });
    }
    
    updateApplicationStatus(applicationId, status, stage) {
        const update = {
            status,
            stage,
            updatedAt: new Date()
        };
        
        if (stage) {
            update.stage = stage;
        }
        
        return this.updateOne(this.applicationsCollection, { _id: applicationId }, update);
    }
    
    // Payment Management
    createPayment(paymentData) {
        const payment = {
            applicationId: paymentData.applicationId,
            userId: paymentData.userId,
            amount: paymentData.amount,
            method: paymentData.method,
            status: 'pending',
            transactionId: null,
            metadata: paymentData.metadata || {}
        };
        
        return this.insertOne(this.paymentsCollection, payment);
    }
    
    updatePaymentStatus(paymentId, status, transactionId = null) {
        const update = {
            status,
            updatedAt: new Date()
        };
        
        if (transactionId) {
            update.transactionId = transactionId;
        }
        
        return this.updateOne(this.paymentsCollection, { _id: paymentId }, update);
    }
    
    // KYC Management
    createKYCVerification(kycData) {
        const kyc = {
            userId: kycData.userId,
            applicationId: kycData.applicationId,
            idType: kycData.idType,
            idNumber: kycData.idNumber,
            documents: kycData.documents,
            status: 'pending',
            verificationLevel: 'basic',
            reviewedBy: null,
            reviewNotes: null
        };
        
        return this.insertOne(this.kycCollection, kyc);
    }
    
    updateKYCStatus(kycId, status, reviewNotes = null) {
        const update = {
            status,
            updatedAt: new Date()
        };
        
        if (reviewNotes) {
            update.reviewNotes = reviewNotes;
        }
        
        return this.updateOne(this.kycCollection, { _id: kycId }, update);
    }
    
    // Grant Management
    getGrantById(grantId) {
        return this.findOne(this.grantsCollection, { id: grantId });
    }
    
    getGrantsByCategory(category) {
        return this.find(this.grantsCollection, { category });
    }
    
    getAllGrants() {
        return this.getCollection(this.grantsCollection);
    }
    
    // Analytics and Statistics
    getApplicationStats() {
        const applications = this.getCollection(this.applicationsCollection);
        
        return {
            total: applications.length,
            pending: applications.filter(app => app.status === 'pending').length,
            approved: applications.filter(app => app.status === 'approved').length,
            rejected: applications.filter(app => app.status === 'rejected').length,
            processing: applications.filter(app => app.status === 'processing').length
        };
    }
    
    getUserStats() {
        const users = this.getCollection(this.usersCollection);
        
        return {
            total: users.length,
            verified: users.filter(user => user.isVerified).length,
            active: users.filter(user => user.status === 'active').length,
            inactive: users.filter(user => user.status === 'inactive').length
        };
    }
    
    getFundingStats() {
        const applications = this.getCollection(this.applicationsCollection);
        const approvedApplications = applications.filter(app => app.status === 'approved');
        
        return {
            totalRequested: applications.reduce((sum, app) => sum + (app.fundingAmount || 0), 0),
            totalApproved: approvedApplications.reduce((sum, app) => sum + (app.fundingAmount || 0), 0),
            totalApplications: applications.length,
            approvedApplications: approvedApplications.length
        };
    }
    
    // Security Methods (Simplified for Demo)
    hashPassword(password) {
        // In production, use proper hashing like bcrypt
        return btoa(password); // Base64 encoding for demo purposes only
    }
    
    verifyPassword(password, hashedPassword) {
        return this.hashPassword(password) === hashedPassword;
    }
    
    generateToken(userId) {
        // In production, use JWT or similar
        return btoa(userId + '_' + Date.now());
    }
    
    // Data Export/Import
    exportData() {
        const data = {
            users: this.getCollection(this.usersCollection),
            applications: this.getCollection(this.applicationsCollection),
            grants: this.getCollection(this.grantsCollection),
            payments: this.getCollection(this.paymentsCollection),
            kyc: this.getCollection(this.kycCollection)
        };
        
        return JSON.stringify(data, null, 2);
    }
    
    importData(jsonData) {
        try {
            const data = JSON.parse(jsonData);
            
            Object.keys(data).forEach(collection => {
                if (data[collection] && Array.isArray(data[collection])) {
                    localStorage.setItem(collection, JSON.stringify(data[collection]));
                }
            });
            
            return true;
        } catch (error) {
            console.error('Error importing data:', error);
            return false;
        }
    }
    
    // Cleanup and Maintenance
    cleanupOldData(days = 30) {
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - days);
        
        const collections = [
            this.applicationsCollection,
            this.paymentsCollection,
            this.kycCollection
        ];
        
        collections.forEach(collectionName => {
            const collection = this.getCollection(collectionName);
            const filtered = collection.filter(doc => {
                const docDate = new Date(doc.createdAt);
                return docDate > cutoffDate;
            });
            this.saveCollection(collectionName, filtered);
        });
    }
    
    // Backup and Restore
    createBackup() {
        const backup = {
            timestamp: new Date().toISOString(),
            version: '1.0.0',
            data: {
                users: this.getCollection(this.usersCollection),
                applications: this.getCollection(this.applicationsCollection),
                grants: this.getCollection(this.grantsCollection),
                payments: this.getCollection(this.paymentsCollection),
                kyc: this.getCollection(this.kycCollection)
            }
        };
        
        const backupKey = `wasamsas_backup_${Date.now()}`;
        localStorage.setItem(backupKey, JSON.stringify(backup));
        
        return backupKey;
    }
    
    restoreBackup(backupKey) {
        const backupData = localStorage.getItem(backupKey);
        if (!backupData) return false;
        
        try {
            const backup = JSON.parse(backupData);
            
            Object.keys(backup.data).forEach(collection => {
                localStorage.setItem(collection, JSON.stringify(backup.data[collection]));
            });
            
            return true;
        } catch (error) {
            console.error('Error restoring backup:', error);
            return false;
        }
    }
}

// Initialize database instance
const database = new WASAMSASDatabase();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WASAMSASDatabase;
}

// Make globally available for browser
if (typeof window !== 'undefined') {
    window.WASAMSASDatabase = WASAMSASDatabase;
    window.database = database;
}

// Sample usage and testing
function testDatabase() {
    console.log('Testing WASAMSAS Database...');
    
    // Test user creation
    const testUser = {
        email: 'test@farmer.com',
        firstName: 'Test',
        lastName: 'Farmer',
        phoneNumber: '1234567890',
        countryCode: '+233',
        dateOfBirth: '1990-01-01',
        gender: 'male',
        password: 'test123'
    };
    
    const createdUser = database.createUser(testUser);
    console.log('Created user:', createdUser);
    
    // Test application creation
    const testApplication = {
        userId: createdUser._id,
        grantId: 'livestock-001',
        grantType: 'livestock',
        fundingAmount: 25000,
        farmDetails: {
            size: 10,
            location: 'Northern Ghana',
            type: 'mixed'
        }
    };
    
    const createdApplication = database.createApplication(testApplication);
    console.log('Created application:', createdApplication);
    
    // Test getting user applications
    const userApplications = database.getUserApplications(createdUser._id);
    console.log('User applications:', userApplications);
    
    // Test getting grants
    const allGrants = database.getAllGrants();
    console.log('All grants:', allGrants);
    
    // Test statistics
    const stats = database.getApplicationStats();
    console.log('Application stats:', stats);
    
    console.log('Database testing completed!');
}

// Run tests if this file is loaded directly
if (typeof window !== 'undefined' && window.location.pathname.includes('database.js')) {
    testDatabase();
}