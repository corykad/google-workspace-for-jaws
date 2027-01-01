; Google Workspace for JAWS 1.5.0-dev.2 - Accessible Inno Setup 6 Installer (JAWS 2024-2027)
; 100% native installation and rollback with zero PowerShell dependency on end-user computers.
#define MyAppName "Google Workspace for JAWS"
#define MyAppVersion "1.5.0-dev.2"
#define MyAppPublisher "Google Workspace for JAWS"

[Setup]
AppId={{9D5F8E3B-6C2A-4B76-8F34-5E9C2D7E0B12}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppVerName={#MyAppName} {#MyAppVersion}
AppPublisher={#MyAppPublisher}
DefaultDirName={localappdata}\GoogleWorkspaceForJAWS\App
DefaultGroupName={#MyAppName}
DisableDirPage=yes
DisableProgramGroupPage=yes
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64compatible
OutputDir=..\dist
OutputBaseFilename=GoogleWorkspaceForJAWS-{#MyAppVersion}-Setup
Compression=lzma2/ultra64
SolidCompression=yes
WizardStyle=modern
UninstallDisplayName={#MyAppName} {#MyAppVersion}
CloseApplications=no
RestartApplications=no
ShowLanguageDialog=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Messages]
WelcomeLabel2=This will install [name/ver] using 100% native JAWS scripts with zero PowerShell, browser extensions, or companion executables.%n%nIncludes:%n- Gmail for JAWS (Improved Native Reader, Outlook-style navigation, headers, reply, search, Safe Practice training)%n- Google Calendar for JAWS (Event Details reader, Outlook-style editor, schedule navigation, Safe Practice training)%n- Google Contacts for JAWS (dedicated Contact Details reader, contact editor, search, views and labels)%n- Google Chat and Spaces for JAWS (MSN/AIM-style conversation list, Alt+1-0 recent messages, Browse and Join Spaces)%n- Google Drive for JAWS (Windows-Explorer-style file list, zero layered chords, auto-VPC file previews, Alt+1-6 views)%n- Built-in Help Center (Alt+Shift+F1) with native Check for Updates%n%nExisting user JAWS scripts are backed up automatically for exact restoration on uninstall.
FinishedLabelNoIcons=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Alt+Shift+F1 inside Gmail, Calendar, Contacts, Chat, or Drive anytime for the Help Center or to Check for Updates.
FinishedLabel=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Alt+Shift+F1 inside Gmail, Calendar, Contacts, Chat, or Drive anytime for the Help Center or to Check for Updates.

[Components]
Name: "gmail"; Description: "Gmail for JAWS (mail.google.com)"; Types: full compact custom
Name: "calendar"; Description: "Google Calendar for JAWS (calendar.google.com)"; Types: full compact custom
Name: "contacts"; Description: "Google Contacts for JAWS (contacts.google.com)"; Types: full compact custom
Name: "chat"; Description: "Google Chat and Spaces for JAWS (chat.google.com)"; Types: full compact custom
Name: "drive"; Description: "Google Drive for JAWS (drive.google.com, Windows Explorer style)"; Types: full compact custom
Name: "launcher"; Description: "Global JAWS Workspace Launcher (Ctrl+Alt+Shift+G from anywhere in Windows)"; Types: full custom
Name: "webshortcuts"; Description: "Start Menu web shortcuts for Gmail, Calendar, Contacts, Chat, and Drive"; Types: full custom

[Tasks]
Name: "desktopicon"; Description: "Create Desktop web shortcuts for Gmail, Calendar, Contacts, Chat, and Drive"; Components: webshortcuts; Flags: unchecked

[Files]
Source: "Prebuilt\JAWS-2026\*"; DestDir: "{app}\Prebuilt\JAWS-2026"; Flags: ignoreversion recursesubdirs createallsubdirs skipifsourcedoesntexist
Source: "Prebuilt\JAWS-2027\*"; DestDir: "{app}\Prebuilt\JAWS-2027"; Flags: ignoreversion recursesubdirs createallsubdirs skipifsourcedoesntexist
Source: "..\SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\CALENDAR_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: calendar
Source: "..\CONTACTS_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: contacts
Source: "..\CHAT_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: chat
Source: "..\DRIVE_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: drive
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\docs\USER_GUIDE.html"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\docs\QUICK_START.txt"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\docs\commands.json"; DestDir: "{app}\docs"; Flags: ignoreversion

[Icons]
Name: "{group}\Google Workspace for JAWS User Guide"; Filename: "{app}\docs\USER_GUIDE.html"
Name: "{group}\Quick-Start Guide"; Filename: "{app}\docs\QUICK_START.txt"
Name: "{group}\Gmail Shortcuts Guide"; Filename: "{app}\SHORTCUTS.txt"; Components: gmail
Name: "{group}\Google Calendar Shortcuts Guide"; Filename: "{app}\CALENDAR_SHORTCUTS.txt"; Components: calendar
Name: "{group}\Google Contacts Shortcuts Guide"; Filename: "{app}\CONTACTS_SHORTCUTS.txt"; Components: contacts
Name: "{group}\Google Chat Shortcuts Guide"; Filename: "{app}\CHAT_SHORTCUTS.txt"; Components: chat
Name: "{group}\Google Drive Shortcuts Guide"; Filename: "{app}\DRIVE_SHORTCUTS.txt"; Components: drive
Name: "{group}\Open Gmail"; Filename: "https://mail.google.com"; Components: webshortcuts
Name: "{group}\Open Google Calendar"; Filename: "https://calendar.google.com"; Components: webshortcuts
Name: "{group}\Open Google Contacts"; Filename: "https://contacts.google.com"; Components: webshortcuts
Name: "{group}\Open Google Chat"; Filename: "https://chat.google.com"; Components: webshortcuts
Name: "{group}\Open Google Drive"; Filename: "https://drive.google.com"; Components: webshortcuts
Name: "{userdesktop}\Gmail"; Filename: "https://mail.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Calendar"; Filename: "https://calendar.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Contacts"; Filename: "https://contacts.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Chat"; Filename: "https://chat.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Drive"; Filename: "https://drive.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"

[UninstallDelete]
Type: files; Name: "{app}\InstalledVersion.txt"

[Run]
Filename: "{app}\docs\USER_GUIDE.html"; Description: "Open Google Workspace for JAWS User Guide"; Flags: postinstall shellexec skipifsilent unchecked
Filename: "{app}\SHORTCUTS.txt"; Description: "View Gmail Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: gmail
Filename: "{app}\CALENDAR_SHORTCUTS.txt"; Description: "View Google Calendar Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: calendar
Filename: "{app}\CONTACTS_SHORTCUTS.txt"; Description: "View Google Contacts Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: contacts
Filename: "{app}\CHAT_SHORTCUTS.txt"; Description: "View Google Chat Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: chat
Filename: "{app}\DRIVE_SHORTCUTS.txt"; Description: "View Google Drive Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: drive

[Code]
var
  JawsPage: TInputOptionWizardPage;
  DetectedVersions: array of String;
  DetectedCount: Integer;
  PreviousPairs: String;
  InstallCompleted: Boolean;

function FindJawsCompiler(const Ver: String): String;
var
  RegTarget, Candidate, ProgW64: String;
begin
  Result := '';
  if IsWin64 then
  begin
    if RegQueryStringValue(HKLM64, 'SOFTWARE\Freedom Scientific\JAWS\' + Ver, 'Target', RegTarget) and (RegTarget <> '') then
    begin
      Candidate := AddBackslash(RegTarget) + 'scompile.exe';
      if FileExists(Candidate) then
      begin
        Result := Candidate;
        Exit;
      end;
    end;
    Candidate := ExpandConstant('{commonpf64}\Freedom Scientific\JAWS\') + Ver + '\scompile.exe';
    if FileExists(Candidate) then
    begin
      Result := Candidate;
      Exit;
    end;
  end;
  if RegQueryStringValue(HKLM32, 'SOFTWARE\Freedom Scientific\JAWS\' + Ver, 'Target', RegTarget) and (RegTarget <> '') then
  begin
    Candidate := AddBackslash(RegTarget) + 'scompile.exe';
    if FileExists(Candidate) then
    begin
      Result := Candidate;
      Exit;
    end;
  end;
  ProgW64 := GetEnv('ProgramW6432');
  if ProgW64 <> '' then
  begin
    Candidate := AddBackslash(ProgW64) + 'Freedom Scientific\JAWS\' + Ver + '\scompile.exe';
    if FileExists(Candidate) then
    begin
      Result := Candidate;
      Exit;
    end;
  end;
  Candidate := ExpandConstant('{commonpf32}\Freedom Scientific\JAWS\') + Ver + '\scompile.exe';
  if FileExists(Candidate) then
  begin
    Result := Candidate;
    Exit;
  end;
end;

procedure DetectInstalledJawsVersions;
var
  Candidates: array[0..3] of String;
  I: Integer;
begin
  Candidates[0] := '2027';
  Candidates[1] := '2026';
  Candidates[2] := '2025';
  Candidates[3] := '2024';
  DetectedCount := 0;
  SetArrayLength(DetectedVersions, 0);
  for I := 0 to 3 do
  begin
    if FindJawsCompiler(Candidates[I]) <> '' then
    begin
      DetectedCount := DetectedCount + 1;
      SetArrayLength(DetectedVersions, DetectedCount);
      DetectedVersions[DetectedCount - 1] := Candidates[I];
    end;
  end;
end;

function NeedsJawsScripts(): Boolean;
begin
  Result := WizardIsComponentSelected('gmail') or WizardIsComponentSelected('calendar') or WizardIsComponentSelected('contacts') or WizardIsComponentSelected('chat') or WizardIsComponentSelected('drive') or WizardIsComponentSelected('launcher');
end;

function InitializeSetup(): Boolean;
begin
  DetectInstalledJawsVersions;
  Result := True;
end;

procedure InitializeWizard;
var
  I: Integer;
begin
  JawsPage := CreateInputOptionPage(
    wpSelectComponents,
    'Select JAWS Versions',
    'Choose which installed JAWS versions should receive the Google Workspace scripts.',
    'Select one or more JAWS versions below, then choose Next. Existing user scripts are backed up automatically.',
    False,
    False
  );
  for I := 0 to DetectedCount - 1 do
  begin
    JawsPage.Add('JAWS ' + DetectedVersions[I]);
    JawsPage.Values[I] := True;
  end;
end;

function ShouldSkipPage(PageID: Integer): Boolean;
begin
  Result := False;
  if PageID = JawsPage.ID then
  begin
    if not NeedsJawsScripts() then
      Result := True;
  end;
end;

function NextButtonClick(CurPageID: Integer): Boolean;
var
  I: Integer;
  AnySelected: Boolean;
begin
  Result := True;
  if CurPageID = wpSelectComponents then
  begin
    if NeedsJawsScripts() and (DetectedCount = 0) then
    begin
      MsgBox(
        'No supported JAWS installation (JAWS 2024, 2025, 2026, or 2027) was found on this computer.' + #13#10 + #13#10 +
        'Install JAWS 2024 through 2027 first, then run Setup again.',
        mbError, MB_OK);
      Result := False;
      Exit;
    end;
  end
  else if CurPageID = JawsPage.ID then
  begin
    AnySelected := False;
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
      begin
        AnySelected := True;
        Break;
      end;
    end;
    if not AnySelected then
    begin
      MsgBox('Please select at least one JAWS version to install the scripts into.', mbError, MB_OK);
      Result := False;
    end;
  end;
end;

function UpdateReadyMemo(Space, NewLine, MemoUserInfoInfo, MemoDirInfo, MemoTypeInfo, MemoComponentsInfo, MemoGroupInfo, MemoTasksInfo: String): String;
var
  I: Integer;
  S: String;
begin
  S := 'Selected components:' + NewLine;
  if WizardIsComponentSelected('gmail') then
    S := S + Space + 'Gmail for JAWS (mail.google.com)' + NewLine;
  if WizardIsComponentSelected('calendar') then
    S := S + Space + 'Google Calendar for JAWS (calendar.google.com)' + NewLine;
  if WizardIsComponentSelected('contacts') then
    S := S + Space + 'Google Contacts for JAWS (contacts.google.com)' + NewLine;
  if WizardIsComponentSelected('chat') then
    S := S + Space + 'Google Chat and Spaces for JAWS (chat.google.com)' + NewLine;
  if WizardIsComponentSelected('drive') then
    S := S + Space + 'Google Drive for JAWS (drive.google.com)' + NewLine;
  if WizardIsComponentSelected('launcher') then
    S := S + Space + 'Global JAWS Workspace Launcher (Ctrl+Alt+Shift+G)' + NewLine;
  if WizardIsComponentSelected('webshortcuts') then
    S := S + Space + 'Google Workspace Web Shortcuts (Start Menu)' + NewLine;

  if NeedsJawsScripts() then
  begin
    S := S + NewLine + 'Selected JAWS versions:' + NewLine;
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
        S := S + Space + 'JAWS ' + DetectedVersions[I] + NewLine;
    end;
  end;

  S := S + NewLine + 'Application files folder:' + NewLine + Space + ExpandConstant('{app}') + NewLine;
  if NeedsJawsScripts() then
    S := S + NewLine + 'Backups for exact rollback:' + NewLine + Space + ExpandConstant('{localappdata}\GoogleWorkspaceForJAWS\Backups');
  Result := S;
end;

function GetCustomSetupExitCode(): Integer;
begin
  Result := 0;
  if not InstallCompleted then Result := 1;
end;

function PairManifest(): String;
begin
  Result := ExpandConstant('{app}\InstalledJawsVersions.txt');
end;

function ReadPairs(): String;
var
  Raw: AnsiString;
begin
  Result := '';
  if not FileExists(PairManifest()) then Exit;
  if not LoadStringFromFile(PairManifest(), Raw) then
    RaiseException('Cannot read the previous JAWS installation record.');
  Result := Trim(String(Raw));
end;

procedure RememberPair(var Pairs: String; Component, Ver: String);
var
  Pair: String;
begin
  Pair := Component + Ver + ',';
  if Pos(',' + Pair, ',' + Pairs) = 0 then Pairs := Pairs + Pair;
end;

function GetPrebuiltDir(const Ver: String): String;
begin
  if (Ver = '2027') and DirExists(ExpandConstant('{app}\Prebuilt\JAWS-2027')) then
    Result := ExpandConstant('{app}\Prebuilt\JAWS-2027')
  else if DirExists(ExpandConstant('{app}\Prebuilt\JAWS-2026')) then
    Result := ExpandConstant('{app}\Prebuilt\JAWS-2026')
  else
    Result := ExpandConstant('{app}\Prebuilt\JAWS-2027');
end;

function GetJawsUserSettingsDir(const Ver: String): String;
begin
  Result := ExpandConstant('{userappdata}\Freedom Scientific\JAWS\') + Ver + '\Settings\enu';
end;

function GetPairBackupDir(const Component, Ver: String): String;
begin
  Result := ExpandConstant('{localappdata}\GoogleWorkspaceForJAWS\Backups\') + Component + '-' + Ver;
end;

function GfjLower(const S: String): String;
var
  I: Integer;
  C: Char;
begin
  Result := S;
  for I := 1 to Length(Result) do
  begin
    C := Result[I];
    if (Ord(C) >= 65) and (Ord(C) <= 90) then
      Result[I] := Chr(Ord(C) + 32);
  end;
end;

procedure SplitTextLines(const Text: String; var Lines: TArrayOfString);
var
  I, Start, N, Count, L: Integer;
begin
  SetArrayLength(Lines, 0);
  Count := 0;
  Start := 1;
  N := Length(Text);
  for I := 1 to N do
  begin
    if Text[I] = #10 then
    begin
      SetArrayLength(Lines, Count + 1);
      L := I - Start;
      if (L > 0) and (Text[Start + L - 1] = #13) then L := L - 1;
      Lines[Count] := Copy(Text, Start, L);
      Count := Count + 1;
      Start := I + 1;
    end;
  end;
  if Start <= N then
  begin
    SetArrayLength(Lines, Count + 1);
    L := N - Start + 1;
    if (L > 0) and (Text[Start + L - 1] = #13) then L := L - 1;
    Lines[Count] := Copy(Text, Start, L);
  end;
end;

function JoinTextLines(const Lines: TArrayOfString): String;
var
  I: Integer;
begin
  Result := '';
  for I := 0 to GetArrayLength(Lines) - 1 do
  begin
    if I > 0 then Result := Result + #13#10;
    Result := Result + Lines[I];
  end;
  if GetArrayLength(Lines) > 0 then Result := Result + #13#10;
end;

function EnsureLauncherBackup(const SrcPath, BackupDir, Name: String): Boolean;
var
  BakFile, FlagFile: String;
begin
  Result := True;
  BakFile := AddBackslash(BackupDir) + Name;
  FlagFile := BakFile + '.absent';
  if FileExists(BakFile) or FileExists(FlagFile) then Exit;
  if FileExists(SrcPath) then
  begin
    if not CopyFile(SrcPath, BakFile, False) then Result := False;
  end
  else
  begin
    if not SaveStringToFile(FlagFile, 'absent', False) then Result := False;
  end;
end;

procedure RestoreLauncherBackup(const DstPath, BackupDir, Name: String; var Ok: Boolean);
var
  BakFile, FlagFile: String;
begin
  BakFile := AddBackslash(BackupDir) + Name;
  FlagFile := BakFile + '.absent';
  if FileExists(BakFile) then
  begin
    if not CopyFile(BakFile, DstPath, False) then Ok := False
    else DeleteFile(BakFile);
  end
  else if FileExists(FlagFile) then
  begin
    if FileExists(DstPath) and (not DeleteFile(DstPath)) then Ok := False;
    DeleteFile(FlagFile);
  end;
end;

procedure InstallLauncherForVersion(const Ver: String);
var
  SrcDir, DstDir, BackupDir, SrcPath, DstPath, Compiler, LowerRaw,
    MyExtPath, MyExtJsb, TrimLine, NewContent, JkmPath, FlagPath: String;
  Raw: AnsiString;
  Lines, OutLines: TArrayOfString;
  I, N, InsertAt, ResultCode: Integer;
  HasInclude, HasBinding, HasCommon, Found: Boolean;
begin
  SrcDir := GetPrebuiltDir(Ver);
  DstDir := GetJawsUserSettingsDir(Ver);
  BackupDir := GetPairBackupDir('Launcher', Ver);
  ForceDirectories(DstDir);
  ForceDirectories(BackupDir);

  { 1. Shared pure-JAWS launcher module. }
  SrcPath := AddBackslash(SrcDir) + 'GfjRvShared.jss';
  DstPath := AddBackslash(DstDir) + 'GfjRvShared.jss';
  if FileExists(SrcPath) then
  begin
    if not EnsureLauncherBackup(DstPath, BackupDir, 'GfjRvShared.jss') then
      RaiseException('Could not back up ' + DstPath);
    if not CopyFile(SrcPath, DstPath, False) then
      RaiseException('Could not install ' + DstPath);
  end;

  { 2. myExtensions.jss / myExtensions.jsb without losing user or Leasey scripts. }
  MyExtPath := AddBackslash(DstDir) + 'myExtensions.jss';
  MyExtJsb := AddBackslash(DstDir) + 'myExtensions.jsb';
  if not FileExists(MyExtPath) then
  begin
    if not EnsureLauncherBackup(MyExtPath, BackupDir, 'myExtensions.jss') then
      RaiseException('Could not record missing ' + MyExtPath);
    if not EnsureLauncherBackup(MyExtJsb, BackupDir, 'myExtensions.jsb') then
      RaiseException('Could not record missing ' + MyExtJsb);
    SrcPath := AddBackslash(SrcDir) + 'myExtensions.jss';
    if FileExists(SrcPath) then
      if not CopyFile(SrcPath, MyExtPath, False) then RaiseException('Could not install ' + MyExtPath);
    SrcPath := AddBackslash(SrcDir) + 'myExtensions.jsb';
    if FileExists(SrcPath) then
      if not CopyFile(SrcPath, MyExtJsb, False) then RaiseException('Could not install ' + MyExtJsb);
  end
  else
  begin
    if not EnsureLauncherBackup(MyExtPath, BackupDir, 'myExtensions.jss') then
      RaiseException('Could not back up ' + MyExtPath);
    if not EnsureLauncherBackup(MyExtJsb, BackupDir, 'myExtensions.jsb') then
      RaiseException('Could not back up ' + MyExtJsb);
    if not LoadStringFromFile(MyExtPath, Raw) then
      RaiseException('Could not read ' + MyExtPath);
    LowerRaw := GfjLower(String(Raw));
    HasInclude := Pos('include "gfjrvshared.jss"', LowerRaw) > 0;
    if not HasInclude then
    begin
      NewContent := 'include "GfjRvShared.jss"' + #13#10 + String(Raw);
      if not SaveStringToFile(MyExtPath, NewContent, False) then
        RaiseException('Could not update ' + MyExtPath);
      FlagPath := AddBackslash(BackupDir) + 'myExtensions.jss.gfjinc';
      if not SaveStringToFile(FlagPath, 'added', False) then
        RaiseException('Could not record launcher include state.');
    end;
    Compiler := FindJawsCompiler(Ver);
    if Compiler <> '' then
      Exec(Compiler, '"' + MyExtPath + '"', DstDir, SW_HIDE, ewWaitUntilTerminated, ResultCode);
  end;

  { 3. default.jkm: never overwrite existing user or Leasey bindings. }
  JkmPath := AddBackslash(DstDir) + 'default.jkm';
  if not FileExists(JkmPath) then
  begin
    if not EnsureLauncherBackup(JkmPath, BackupDir, 'default.jkm') then
      RaiseException('Could not record missing ' + JkmPath);
    if not SaveStringToFile(JkmPath,
      '[Common Keys]' + #13#10 + 'Control+Alt+Shift+G=GfjWorkspaceLauncher' + #13#10, False) then
      RaiseException('Could not create ' + JkmPath);
    FlagPath := AddBackslash(BackupDir) + 'default.jkm.gfjline';
    SaveStringToFile(FlagPath, 'added', False);
  end
  else
  begin
    if not LoadStringFromFile(JkmPath, Raw) then
      RaiseException('Could not read ' + JkmPath);
    SplitTextLines(String(Raw), Lines);
    N := GetArrayLength(Lines);
    HasBinding := False;
    HasCommon := False;
    for I := 0 to N - 1 do
    begin
      TrimLine := Trim(Lines[I]);
      if Pos('control+alt+shift+g=', GfjLower(TrimLine)) = 1 then HasBinding := True;
      if GfjLower(TrimLine) = '[common keys]' then HasCommon := True;
    end;
    if not HasBinding then
    begin
      if not EnsureLauncherBackup(JkmPath, BackupDir, 'default.jkm') then
        RaiseException('Could not back up ' + JkmPath);
      if HasCommon then
      begin
        InsertAt := N;
        Found := False;
        for I := 0 to N - 1 do
        begin
          if (not Found) and (GfjLower(Trim(Lines[I])) = '[common keys]') then
          begin
            Found := True;
            InsertAt := I + 1;
          end;
        end;
        SetArrayLength(OutLines, N + 1);
        for I := 0 to InsertAt - 1 do OutLines[I] := Lines[I];
        OutLines[InsertAt] := 'Control+Alt+Shift+G=GfjWorkspaceLauncher';
        for I := InsertAt to N - 1 do OutLines[I + 1] := Lines[I];
      end
      else
      begin
        SetArrayLength(OutLines, N + 2);
        for I := 0 to N - 1 do OutLines[I] := Lines[I];
        OutLines[N] := '[Common Keys]';
        OutLines[N + 1] := 'Control+Alt+Shift+G=GfjWorkspaceLauncher';
      end;
      if not SaveStringToFile(JkmPath, JoinTextLines(OutLines), False) then
        RaiseException('Could not update ' + JkmPath);
      FlagPath := AddBackslash(BackupDir) + 'default.jkm.gfjline';
      if not SaveStringToFile(FlagPath, 'added', False) then
        RaiseException('Could not record launcher keymap state.');
    end;
  end;
end;

procedure RestoreLauncherForVersion(const Ver: String; var Failed: String);
var
  DstDir, BackupDir, MyExtPath, MyExtJsb, JkmPath, SharedPath, FlagPath: String;
  Raw: AnsiString;
  Lines, OutLines: TArrayOfString;
  TrimLine, Compiler: String;
  I, N, OutN, ResultCode: Integer;
  Ok, HasMeaningful: Boolean;
begin
  DstDir := GetJawsUserSettingsDir(Ver);
  BackupDir := GetPairBackupDir('Launcher', Ver);
  Ok := True;

  { 1. default.jkm: remove ONLY our exact launcher line. }
  JkmPath := AddBackslash(DstDir) + 'default.jkm';
  FlagPath := AddBackslash(BackupDir) + 'default.jkm.gfjline';
  if FileExists(FlagPath) then
  begin
    if FileExists(JkmPath) then
    begin
      if LoadStringFromFile(JkmPath, Raw) then
      begin
        SplitTextLines(String(Raw), Lines);
        N := GetArrayLength(Lines);
        SetArrayLength(OutLines, N);
        OutN := 0;
        for I := 0 to N - 1 do
        begin
          TrimLine := Trim(Lines[I]);
          if GfjLower(TrimLine) <> 'control+alt+shift+g=gfjworkspacelauncher' then
          begin
            OutLines[OutN] := Lines[I];
            OutN := OutN + 1;
          end;
        end;
        SetArrayLength(OutLines, OutN);
        HasMeaningful := False;
        for I := 0 to OutN - 1 do
        begin
          TrimLine := Trim(OutLines[I]);
          if (TrimLine <> '') and (GfjLower(TrimLine) <> '[common keys]') then HasMeaningful := True;
        end;
        if (not HasMeaningful) and FileExists(AddBackslash(BackupDir) + 'default.jkm.absent') then
        begin
          if FileExists(JkmPath) and (not DeleteFile(JkmPath)) then Ok := False;
        end
        else
        begin
          if not SaveStringToFile(JkmPath, JoinTextLines(OutLines), False) then Ok := False;
        end;
      end
      else Ok := False;
    end;
    DeleteFile(FlagPath);
  end;

  { 2. myExtensions.jss / myExtensions.jsb. }
  MyExtPath := AddBackslash(DstDir) + 'myExtensions.jss';
  MyExtJsb := AddBackslash(DstDir) + 'myExtensions.jsb';
  FlagPath := AddBackslash(BackupDir) + 'myExtensions.jss.gfjinc';
  if FileExists(FlagPath) then
  begin
    { Custom user/Leasey file: remove only the include we added and recompile natively. }
    if FileExists(MyExtPath) then
    begin
      if LoadStringFromFile(MyExtPath, Raw) then
      begin
        SplitTextLines(String(Raw), Lines);
        N := GetArrayLength(Lines);
        SetArrayLength(OutLines, N);
        OutN := 0;
        for I := 0 to N - 1 do
        begin
          TrimLine := Trim(Lines[I]);
          if GfjLower(TrimLine) <> 'include "gfjrvshared.jss"' then
          begin
            OutLines[OutN] := Lines[I];
            OutN := OutN + 1;
          end;
        end;
        SetArrayLength(OutLines, OutN);
        HasMeaningful := False;
        for I := 0 to OutN - 1 do
        begin
          TrimLine := Trim(OutLines[I]);
          if (TrimLine <> '') and (Copy(TrimLine, 1, 1) <> ';') then HasMeaningful := True;
        end;
        if HasMeaningful then
        begin
          if not SaveStringToFile(MyExtPath, JoinTextLines(OutLines), False) then Ok := False;
          Compiler := FindJawsCompiler(Ver);
          if Compiler <> '' then
            Exec(Compiler, '"' + MyExtPath + '"', DstDir, SW_HIDE, ewWaitUntilTerminated, ResultCode);
          DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jsb');
          DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jsb.absent');
        end
        else
        begin
          if FileExists(MyExtPath) and (not DeleteFile(MyExtPath)) then Ok := False;
          RestoreLauncherBackup(MyExtJsb, BackupDir, 'myExtensions.jsb', Ok);
        end;
      end
      else Ok := False;
    end;
    DeleteFile(FlagPath);
  end
  else
  begin
    if FileExists(AddBackslash(BackupDir) + 'myExtensions.jss.absent') then
    begin
      if FileExists(MyExtPath) and (not DeleteFile(MyExtPath)) then Ok := False;
      RestoreLauncherBackup(MyExtJsb, BackupDir, 'myExtensions.jsb', Ok);
      DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jss.absent');
    end
    else
    begin
      RestoreLauncherBackup(MyExtJsb, BackupDir, 'myExtensions.jsb', Ok);
      DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jss.absent');
    end;
    DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jss');
  end;

  { 3. Shared launcher module. }
  SharedPath := AddBackslash(DstDir) + 'GfjRvShared.jss';
  RestoreLauncherBackup(SharedPath, BackupDir, 'GfjRvShared.jss', Ok);

  if not Ok then
    RememberPair(Failed, 'Launcher', Ver)
  else
  begin
    DeleteFile(AddBackslash(BackupDir) + 'myExtensions.jsb');
    RemoveDir(BackupDir);
  end;
end;

procedure RestoreLauncherPairs(const Pairs: String; var Failed: String);
var
  Year: Integer;
  Ver: String;
begin
  for Year := 2024 to 2027 do
  begin
    Ver := IntToStr(Year);
    if Pos(',' + 'Launcher' + Ver + ',', ',' + Pairs) > 0 then
      RestoreLauncherForVersion(Ver, Failed);
  end;
end;

procedure GetComponentFiles(const Component: String; var Files: TArrayOfString);
begin
  if Component = 'Gmail' then
  begin
    SetArrayLength(Files, 4);
    Files[0] := 'Gmail.jsb';
    Files[1] := 'Gmail.jkm';
    Files[2] := 'Gmail.jss';
    Files[3] := 'GfjRvShared.jss';
  end
  else if Component = 'Calendar' then
  begin
    SetArrayLength(Files, 3);
    Files[0] := 'calendar.google.com.jsb';
    Files[1] := 'calendar.google.com.jkm';
    Files[2] := 'calendar.google.com.jss';
  end
  else if Component = 'Contacts' then
  begin
    SetArrayLength(Files, 3);
    Files[0] := 'contacts.google.com.jsb';
    Files[1] := 'contacts.google.com.jkm';
    Files[2] := 'contacts.google.com.jss';
  end
  else if Component = 'Chat' then
  begin
    SetArrayLength(Files, 3);
    Files[0] := 'chat.google.com.jsb';
    Files[1] := 'chat.google.com.jkm';
    Files[2] := 'chat.google.com.jss';
  end
  else if Component = 'Drive' then
  begin
    SetArrayLength(Files, 3);
    Files[0] := 'drive.google.com.jsb';
    Files[1] := 'drive.google.com.jkm';
    Files[2] := 'drive.google.com.jss';
  end
  else
    SetArrayLength(Files, 0);
end;

procedure InstallComponentPair(const Component, Ver: String);
var
  SrcDir, DstDir, BackupDir, SrcFile, DstFile, BakFile, FlagFile: String;
  Files: TArrayOfString;
  I: Integer;
begin
  SrcDir := GetPrebuiltDir(Ver);
  DstDir := GetJawsUserSettingsDir(Ver);
  BackupDir := GetPairBackupDir(Component, Ver);
  ForceDirectories(DstDir);
  ForceDirectories(BackupDir);
  GetComponentFiles(Component, Files);
  for I := 0 to GetArrayLength(Files) - 1 do
  begin
    SrcFile := AddBackslash(SrcDir) + Files[I];
    DstFile := AddBackslash(DstDir) + Files[I];
    BakFile := AddBackslash(BackupDir) + Files[I];
    FlagFile := BakFile + '.absent';
    if FileExists(SrcFile) then
    begin
      if (not FileExists(BakFile)) and (not FileExists(FlagFile)) then
      begin
        if FileExists(DstFile) then
        begin
          if not CopyFile(DstFile, BakFile, False) then
            RaiseException('Could not back up ' + DstFile);
        end
        else
        begin
          SaveStringToFile(FlagFile, 'absent', False);
        end;
      end;
      if not CopyFile(SrcFile, DstFile, False) then
        RaiseException('Could not install ' + DstFile);
    end;
  end;
end;

function GetDriveConfigStateFile(const Ver: String): String;
begin
  Result := AddBackslash(GetPairBackupDir('Drive', Ver)) + 'ConfigNamesState.ini';
end;

procedure ApplyDriveConfigNames(const Ver: String);
var
  CfgPath, StatePath, CurVal: String;
  Existed: Boolean;
begin
  CfgPath := AddBackslash(GetJawsUserSettingsDir(Ver)) + 'ConfigNames.ini';
  StatePath := GetDriveConfigStateFile(Ver);
  ForceDirectories(ExtractFileDir(StatePath));
  { Record original pre-install state once so upgrades preserve exact rollback. }
  if not FileExists(StatePath) then
  begin
    Existed := FileExists(CfgPath);
    if Existed then
      CurVal := GetIniString('Domains', 'drive.google.com', '__GFJ_ABSENT__', CfgPath)
    else
      CurVal := '__GFJ_ABSENT__';
    SetIniString('State', 'Existed', IntToStr(Ord(Existed)), StatePath);
    if CurVal = '__GFJ_ABSENT__' then
    begin
      SetIniString('State', 'HadEntry', '0', StatePath);
      SetIniString('State', 'PriorValue', '', StatePath);
    end
    else
    begin
      SetIniString('State', 'HadEntry', '1', StatePath);
      SetIniString('State', 'PriorValue', CurVal, StatePath);
    end;
    SetIniString('State', 'OwnedValue', 'drive.google.com', StatePath);
  end
  else
  begin
    { On upgrade, preserve any custom non-default mapping the user configured after initial install. }
    if FileExists(CfgPath) then
    begin
      CurVal := GetIniString('Domains', 'drive.google.com', '', CfgPath);
      if (CurVal <> '') and (CompareText(CurVal, 'drive.google.com') <> 0) and (CompareText(CurVal, 'Google Docs') <> 0) then
        Exit;
    end;
  end;
  SetIniString('Domains', 'drive.google.com', 'drive.google.com', CfgPath);
end;

procedure RestoreDriveConfigNames(const Ver: String);
var
  CfgPath, StatePath, CurVal, OwnedVal, PriorVal, RawStr: String;
  Raw: AnsiString;
  HadEntry, Existed: Boolean;
begin
  CfgPath := AddBackslash(GetJawsUserSettingsDir(Ver)) + 'ConfigNames.ini';
  StatePath := GetDriveConfigStateFile(Ver);
  if not FileExists(StatePath) then Exit;
  if FileExists(CfgPath) then
  begin
    OwnedVal := GetIniString('State', 'OwnedValue', 'drive.google.com', StatePath);
    CurVal := GetIniString('Domains', 'drive.google.com', '__GFJ_ABSENT__', CfgPath);
    { Ownership check: only roll back if drive.google.com is still our owned value. }
    if CompareText(CurVal, OwnedVal) = 0 then
    begin
      HadEntry := (GetIniString('State', 'HadEntry', '0', StatePath) = '1');
      Existed := (GetIniString('State', 'Existed', '1', StatePath) = '1');
      if HadEntry then
      begin
        PriorVal := GetIniString('State', 'PriorValue', '', StatePath);
        SetIniString('Domains', 'drive.google.com', PriorVal, CfgPath);
      end
      else
      begin
        DeleteIniEntry('Domains', 'drive.google.com', CfgPath);
        if (not Existed) and LoadStringFromFile(CfgPath, Raw) then
        begin
          RawStr := String(Raw);
          StringChangeEx(RawStr, '[Domains]', '', True);
          if Trim(RawStr) = '' then
            DeleteFile(CfgPath);
        end;
      end;
    end;
  end;
  DeleteFile(StatePath);
end;

procedure RestoreComponentPair(const Component, Ver: String; var Failed: String);
var
  DstDir, BackupDir, DstFile, BakFile, FlagFile: String;
  Files: TArrayOfString;
  I: Integer;
  Ok: Boolean;
begin
  DstDir := GetJawsUserSettingsDir(Ver);
  BackupDir := GetPairBackupDir(Component, Ver);
  GetComponentFiles(Component, Files);
  Ok := True;
  for I := 0 to GetArrayLength(Files) - 1 do
  begin
    DstFile := AddBackslash(DstDir) + Files[I];
    BakFile := AddBackslash(BackupDir) + Files[I];
    FlagFile := BakFile + '.absent';
    if FileExists(BakFile) then
    begin
      if not CopyFile(BakFile, DstFile, False) then Ok := False
      else DeleteFile(BakFile);
    end
    else if FileExists(FlagFile) then
    begin
      if FileExists(DstFile) and (not DeleteFile(DstFile)) then Ok := False;
      DeleteFile(FlagFile);
    end;
  end;
  if Component = 'Drive' then
    RestoreDriveConfigNames(Ver);
  if not Ok then
    RememberPair(Failed, Component, Ver);
end;

procedure RestorePairs(const Component, Pairs: String; var Failed: String);
var
  Year: Integer;
  Ver: String;
begin
  for Year := 2024 to 2027 do
  begin
    Ver := IntToStr(Year);
    if Pos(',' + Component + Ver + ',', ',' + Pairs) > 0 then
      RestoreComponentPair(Component, Ver, Failed);
  end;
end;

function HasCmdLineSwitch(const SwitchName: String): Boolean;
var
  I: Integer;
begin
  Result := False;
  for I := 1 to ParamCount do
  begin
    if CompareText(ParamStr(I), SwitchName) = 0 then
    begin
      Result := True;
      Exit;
    end;
  end;
end;

procedure SpeakViaJaws(const Msg: String; Interrupt: Boolean);
var
  JawsApi: Variant;
begin
  try
    JawsApi := CreateOleObject('FreedomSci.JawsApi');
    JawsApi.SayString(Msg, Interrupt);
  except
  end;
end;

procedure RestartJawsAfterAutoUpdate();
var
  JawsApi: Variant;
  Ok: Boolean;
  I, ErrCode: Integer;
  JfwExe: String;
begin
  Ok := False;
  try
    JawsApi := CreateOleObject('FreedomSci.JawsApi');
    JawsApi.SayString('Google Workspace for JAWS {#MyAppVersion} installation complete. Restarting JAWS now.', True);
    Sleep(2400);
    Ok := JawsApi.RunScript('RestartWithoutDump');
  except
  end;
  if not Ok then
  begin
    for I := DetectedCount - 1 downto 0 do
    begin
      JfwExe := ExpandConstant('{commonpf64}\Freedom Scientific\JAWS\') + DetectedVersions[I] + '\jfw.exe';
      if FileExists(JfwExe) then
      begin
        ShellExec('', JfwExe, '/Restart', '', SW_SHOWNORMAL, ewNoWait, ErrCode);
        Exit;
      end;
    end;
  end;
end;

procedure RecordCompletedVersion();
begin
  if not SaveStringToFile(ExpandConstant('{app}\InstalledVersion.txt'), '{#MyAppVersion}', False) then
    RaiseException('Could not record the completed installation version.');
  InstallCompleted := True;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  I: Integer;
begin
  if CurStep = ssInstall then
  begin
    PreviousPairs := ReadPairs();
    if HasCmdLineSwitch('/GFJAUTOUPDATE') then
      SpeakViaJaws('Installing Google Workspace for JAWS {#MyAppVersion}. Please wait.', False);
  end;
  if (CurStep = ssPostInstall) and NeedsJawsScripts() then
  begin
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
      begin
        if WizardIsComponentSelected('gmail') then
        begin
          InstallComponentPair('Gmail', DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Gmail', DetectedVersions[I]);
        end;
        if WizardIsComponentSelected('calendar') then
        begin
          InstallComponentPair('Calendar', DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Calendar', DetectedVersions[I]);
        end;
        if WizardIsComponentSelected('contacts') then
        begin
          InstallComponentPair('Contacts', DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Contacts', DetectedVersions[I]);
        end;
        if WizardIsComponentSelected('chat') then
        begin
          InstallComponentPair('Chat', DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Chat', DetectedVersions[I]);
        end;
        if WizardIsComponentSelected('drive') then
        begin
          InstallComponentPair('Drive', DetectedVersions[I]);
          ApplyDriveConfigNames(DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Drive', DetectedVersions[I]);
        end;
        if WizardIsComponentSelected('launcher') then
        begin
          InstallLauncherForVersion(DetectedVersions[I]);
          RememberPair(PreviousPairs, 'Launcher', DetectedVersions[I]);
        end;
      end;
    end;
    if not SaveStringToFile(PairManifest(), PreviousPairs, False) then
      RaiseException('Could not record the selected JAWS components and versions for rollback.');
  end;
  if CurStep = ssPostInstall then
  begin
    { Clean up any legacy HKCU PowerShell launcher autostart entry from older installs. }
    RegDeleteValue(HKCU, 'Software\Microsoft\Windows\CurrentVersion\Run', 'GoogleWorkspaceForJAWSLauncher');
    RecordCompletedVersion();
  end;
  if (CurStep = ssDone) and InstallCompleted and (not WizardSilent()) then
  begin
    MsgBox(
      'What''s New in 1.5.0-dev.2: Privacy-Safe Bug Reporting & Zero-EXE Portable Updater' + #13#10 + #13#10 +
      '1. Privacy-Safe Bug Reporting (Control+Alt+Shift+D):' + #13#10 +
      '   - Press Control+Alt+Shift+D in Gmail, Calendar, Contacts, or Chat and choose "8. Send Bug Report to Developer" (or press Control+Alt+Shift+G from anywhere).' + #13#10 +
      '   - Optional: Double-tap Control+Alt+Shift+D to toggle continuous Flight Recorder logging ON or OFF (OFF by default).' + #13#10 +
      '   - Preview before sending: Never collects email text, subjects, senders, chat messages, contacts, or account addresses—only JAWS/browser version, settings, timings, and a sanitized UI skeleton. JAWS announces a 4-character Report Code after sending.' + #13#10 + #13#10 +
      '2. Zero-EXE Portable Script-Only Updater (Locked-Down Work PCs):' + #13#10 +
      '   - Check for Updates (Control+Alt+Shift+G or Alt+Shift+F1) now includes a "Portable script-only update (No .exe)" option that downloads Portable.zip and updates your JAWS scripts directly without running any .exe or PowerShell, while preserving Leasey and personal scripts.',
      mbInformation, MB_OK);
  end;
  if (CurStep = ssDone) and InstallCompleted and HasCmdLineSwitch('/GFJAUTOUPDATE') then
    RestartJawsAfterAutoUpdate();
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  Pairs, Failed: String;
begin
  if CurUninstallStep = usUninstall then
  begin
    Pairs := ReadPairs();
    if Pairs <> '' then
    begin
      Failed := '';
      { Restore the launcher first so shared GfjRvShared.jss backup chains unwind cleanly. }
      RestoreLauncherPairs(Pairs, Failed);
      RestorePairs('Gmail', Pairs, Failed);
      RestorePairs('Calendar', Pairs, Failed);
      RestorePairs('Contacts', Pairs, Failed);
      RestorePairs('Chat', Pairs, Failed);
      RestorePairs('Drive', Pairs, Failed);
      if Failed = '' then DeleteFile(PairManifest())
      else SaveStringToFile(PairManifest(), Failed, False);
    end;
  end;
end;
