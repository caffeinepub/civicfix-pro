import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Time "mo:core/Time";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  type StressLevel = {
    #low : Text;
    #moderate : Text;
    #high : Text;
  };

  type StressResponse = {
    stressLevel : StressLevel;
    explanation : Text;
    copingTips : [Text];
  };

  type ReminderType = {
    #hydration;
    #exercise;
  };

  type ReminderSettings = {
    hydrationEnabled : Bool;
    numHydrationReminders : Nat;
    exerciseEnabled : Bool;
    numExerciseReminders : Nat;
  };

  type CompletionHistory = {
    hydrationCompletedTimestamps : List.List<Int>;
    exerciseCompletedTimestamps : List.List<Int>;
  };

  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();
  let reminderSettings = Map.empty<Principal, ReminderSettings>();
  let completionHistory = Map.empty<Principal, CompletionHistory>();

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  func mapToInternalRange(score : Nat8) : Nat8 {
    switch (score) {
      case (1) { 0 };
      case (2) { 4 };
      case (3) { 8 };
      case (4) { 12 };
      case (5) { 16 };
      case (_) { Runtime.trap("Invalid score. Must be between 1 and 5.") };
    };
  };

  func calculateRange(sum : Nat8) : StressLevel {
    if (sum <= 24) {
      #low("Low Stress");
    } else if (sum <= 40) {
      #moderate("Moderate Stress");
    } else { #high("High Stress") };
  };

  func getExplanation(stressLevel : StressLevel) : Text {
    switch (stressLevel) {
      case (#low _) {
        "Great job! Your answers suggest you are experiencing low stress levels. Remember to keep up your healthy habits and take breaks when needed.";
      };
      case (#moderate _) {
        "Your stress level is moderate. It's normal to feel stressed sometimes, but try to incorporate some relaxation techniques and manage your workload effectively.";
      };
      case (#high _) {
        "It looks like you are experiencing a high level of stress. This is a sign that you should take extra care of yourself. Remember, it's okay to ask for help and take breaks.";
      };
    };
  };

  func getCopingTips() : [Text] {
    [
      "Make a study plan and stick to it.",
      "Take regular short breaks during study sessions.",
      "Practice deep breathing or mindfulness exercises.",
      "Talk to someone you trust about how you're feeling.",
      "Keep a consistent sleep schedule.",
      "Eat healthy meals and drink plenty of water.",
      "Get some physical activity each day.",
      "Try to focus on one task at a time.",
    ];
  };

  public query ({ caller }) func analyzeStress(
    recentSleep : Nat8,
    mealsSkipped : Nat8,
    academicConcerns : Nat8,
    somaticSymptoms : Nat8,
    socialExperience : Nat8,
  ) : async StressResponse {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can analyze stress");
    };

    let totalScore = mapToInternalRange(recentSleep) + mapToInternalRange(mealsSkipped) + mapToInternalRange(academicConcerns) + mapToInternalRange(somaticSymptoms) + mapToInternalRange(socialExperience);

    let stressLevel = calculateRange(totalScore);
    let explanation = getExplanation(stressLevel);
    let copingTips = getCopingTips();

    {
      stressLevel;
      explanation;
      copingTips;
    };
  };

  public query ({ caller }) func getEncouragingMessage() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access encouraging messages");
    };
    "Remember, stress is a normal part of life. It's important to take care of yourself and reach out if you need support. You're doing great!";
  };

  public query ({ caller }) func getAllCopingTips() : async [Text] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access coping tips");
    };
    getCopingTips();
  };

  // REMINDERS - Authorization Protected

  public query ({ caller }) func getReminderSettings() : async ?ReminderSettings {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access reminder settings");
    };
    reminderSettings.get(caller);
  };

  public query ({ caller }) func getReminderSettingsForUser(user : Principal) : async ?ReminderSettings {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own reminder settings");
    };
    reminderSettings.get(user);
  };

  public shared ({ caller }) func saveReminderSettings(settings : ReminderSettings) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save reminder settings");
    };
    reminderSettings.add(caller, settings);
  };

  public query ({ caller }) func getCompletionHistory() : async ?{
    hydrationCompletedTimestamps : [Int];
    exerciseCompletedTimestamps : [Int];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access completion history");
    };
    completionHistory.get(caller).map(
      func(history) {
        {
          hydrationCompletedTimestamps = history.hydrationCompletedTimestamps.toArray();
          exerciseCompletedTimestamps = history.exerciseCompletedTimestamps.toArray();
        };
      }
    );
  };

  public query ({ caller }) func getCompletionHistoryForUser(user : Principal) : async ?{
    hydrationCompletedTimestamps : [Int];
    exerciseCompletedTimestamps : [Int];
  } {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own completion history");
    };
    completionHistory.get(user).map(
      func(history) {
        {
          hydrationCompletedTimestamps = history.hydrationCompletedTimestamps.toArray();
          exerciseCompletedTimestamps = history.exerciseCompletedTimestamps.toArray();
        };
      }
    );
  };

  public shared ({ caller }) func recordCompletion(reminderType : ReminderType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can record completions");
    };

    let now = Time.now();

    switch (completionHistory.get(caller)) {
      case (null) {
        let newHistory : CompletionHistory = {
          hydrationCompletedTimestamps = if (reminderType == #hydration) {
            let hydrationCompletedTimestamps = List.empty<Int>();
            hydrationCompletedTimestamps.add(now);
            hydrationCompletedTimestamps;
          } else { List.empty<Int>() };
          exerciseCompletedTimestamps = if (reminderType == #exercise) {
            let exerciseCompletedTimestamps = List.empty<Int>();
            exerciseCompletedTimestamps.add(now);
            exerciseCompletedTimestamps;
          } else { List.empty<Int>() };
        };
        completionHistory.add(caller, newHistory);
      };
      case (?existing) {
        let updatedHistory : CompletionHistory = {
          hydrationCompletedTimestamps = if (reminderType == #hydration) {
            let updated = existing.hydrationCompletedTimestamps.clone();
            updated.add(now);
            updated;
          } else { existing.hydrationCompletedTimestamps };
          exerciseCompletedTimestamps = if (reminderType == #exercise) {
            let updated = existing.exerciseCompletedTimestamps.clone();
            updated.add(now);
            updated;
          } else { existing.exerciseCompletedTimestamps };
        };
        completionHistory.add(caller, updatedHistory);
      };
    };
  };

  public shared ({ caller }) func clearHistoryForReminderType(reminderType : ReminderType) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear their history");
    };

    switch (completionHistory.get(caller)) {
      case (null) {
        Runtime.trap("No history for this user.");
      };
      case (?existing) {
        let updatedHistory : CompletionHistory = {
          hydrationCompletedTimestamps = if (reminderType == #hydration) {
            List.empty<Int>();
          } else { existing.hydrationCompletedTimestamps };
          exerciseCompletedTimestamps = if (reminderType == #exercise) {
            List.empty<Int>();
          } else { existing.exerciseCompletedTimestamps };
        };
        completionHistory.add(caller, updatedHistory);
      };
    };
  };

  public query ({ caller }) func getWeeklyCompletionHistory(reminderType : ReminderType) : async {
    dayOfWeek : Nat;
    completions : [Nat];
  } {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access weekly completion history");
    };

    let history = switch (completionHistory.get(caller)) {
      case (null) { Runtime.trap("No history for this user.") };
      case (?history) { history };
    };
    let completions = Array.tabulate(7, func(_) { 0 });

    let reminderTimestamps = switch (reminderType) {
      case (#hydration) {
        history.hydrationCompletedTimestamps.toArray();
      };
      case (#exercise) {
        history.exerciseCompletedTimestamps.toArray();
      };
    };

    var currentCompletions = completions;
    for (timestamp in reminderTimestamps.values()) {
      let dayOfWeek = (timestamp / (24 * 60 * 60 * 1_000_000_000)) % 7 : Int;
      if (dayOfWeek >= 0 and dayOfWeek < 7) {
        currentCompletions := Array.tabulate<Nat>(
          7,
          func(i) {
            if (i == dayOfWeek) {
              currentCompletions[i] + 1;
            } else {
              currentCompletions[i];
            };
          },
        );
      };
    };

    { dayOfWeek = 0; completions = currentCompletions };
  };

  public query ({ caller }) func getWeeklyCompletionHistoryForUser(user : Principal, reminderType : ReminderType) : async {
    dayOfWeek : Nat;
    completions : [Nat];
  } {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own weekly completion history");
    };

    let history = switch (completionHistory.get(user)) {
      case (null) { Runtime.trap("No history for this user.") };
      case (?history) { history };
    };
    let completions = Array.tabulate(7, func(_) { 0 });

    let reminderTimestamps = switch (reminderType) {
      case (#hydration) {
        history.hydrationCompletedTimestamps.toArray();
      };
      case (#exercise) {
        history.exerciseCompletedTimestamps.toArray();
      };
    };

    var currentCompletions = completions;
    for (timestamp in reminderTimestamps.values()) {
      let dayOfWeek = (timestamp / (24 * 60 * 60 * 1_000_000_000)) % 7 : Int;
      if (dayOfWeek >= 0 and dayOfWeek < 7) {
        currentCompletions := Array.tabulate<Nat>(
          7,
          func(i) {
            if (i == dayOfWeek) {
              currentCompletions[i] + 1;
            } else {
              currentCompletions[i];
            };
          },
        );
      };
    };

    { dayOfWeek = 0; completions = currentCompletions };
  };

  public shared ({ caller }) func deleteUserData() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can delete their own data");
    };
    reminderSettings.remove(caller);
    completionHistory.remove(caller);
    userProfiles.remove(caller);
  };

  public shared ({ caller }) func deleteUserDataForUser(user : Principal) : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can delete other users' data");
    };
    reminderSettings.remove(user);
    completionHistory.remove(user);
    userProfiles.remove(user);
  };

  public shared ({ caller }) func resetAllHistories() : async () {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can reset all histories");
    };
    completionHistory.clear();
  };

  public query ({ caller }) func getGlobalStats() : async [(Text, ReminderType, Nat)] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view global stats");
    };

    let results = List.empty<(Text, ReminderType, Nat)>();

    for ((user, history) in completionHistory.entries()) {
      let userId = user.toText();
      let hydrationCount = history.hydrationCompletedTimestamps.size();
      let exerciseCount = history.exerciseCompletedTimestamps.size();

      results.add((userId, #hydration, hydrationCount));
      results.add((userId, #exercise, exerciseCount));
    };

    results.toArray();
  };

  public query ({ caller }) func testConnection() : async Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can test connection");
    };
    "Connected successfully!";
  };
};
