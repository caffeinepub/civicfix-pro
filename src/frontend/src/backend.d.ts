import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface StressResponse {
    stressLevel: StressLevel;
    explanation: string;
    copingTips: Array<string>;
}
export interface ReminderSettings {
    exerciseEnabled: boolean;
    numExerciseReminders: bigint;
    numHydrationReminders: bigint;
    hydrationEnabled: boolean;
}
export type StressLevel = {
    __kind__: "low";
    low: string;
} | {
    __kind__: "high";
    high: string;
} | {
    __kind__: "moderate";
    moderate: string;
};
export interface UserProfile {
    name: string;
}
export enum ReminderType {
    exercise = "exercise",
    hydration = "hydration"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    analyzeStress(recentSleep: number, mealsSkipped: number, academicConcerns: number, somaticSymptoms: number, socialExperience: number): Promise<StressResponse>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    clearHistoryForReminderType(reminderType: ReminderType): Promise<void>;
    deleteUserData(): Promise<void>;
    deleteUserDataForUser(user: Principal): Promise<void>;
    getAllCopingTips(): Promise<Array<string>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCompletionHistory(): Promise<{
        exerciseCompletedTimestamps: Array<bigint>;
        hydrationCompletedTimestamps: Array<bigint>;
    } | null>;
    getCompletionHistoryForUser(user: Principal): Promise<{
        exerciseCompletedTimestamps: Array<bigint>;
        hydrationCompletedTimestamps: Array<bigint>;
    } | null>;
    getEncouragingMessage(): Promise<string>;
    getGlobalStats(): Promise<Array<[string, ReminderType, bigint]>>;
    getReminderSettings(): Promise<ReminderSettings | null>;
    getReminderSettingsForUser(user: Principal): Promise<ReminderSettings | null>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    getWeeklyCompletionHistory(reminderType: ReminderType): Promise<{
        completions: Array<bigint>;
        dayOfWeek: bigint;
    }>;
    getWeeklyCompletionHistoryForUser(user: Principal, reminderType: ReminderType): Promise<{
        completions: Array<bigint>;
        dayOfWeek: bigint;
    }>;
    isCallerAdmin(): Promise<boolean>;
    recordCompletion(reminderType: ReminderType): Promise<void>;
    resetAllHistories(): Promise<void>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    saveReminderSettings(settings: ReminderSettings): Promise<void>;
    testConnection(): Promise<string>;
}
