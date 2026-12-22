; Google Workspace for JAWS 2.0.2 - Accessible Inno Setup 6 Installer (JAWS 2024-2027)
; 100% native installation and rollback with zero PowerShell dependency on end-user computers.
#define MyAppName "Google Workspace for JAWS"
#define MyAppVersion "2.0.2"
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
WelcomeLabel2=This will install [name/ver] using 100% native JAWS scripts with zero PowerShell, browser extensions, or companion executables.%n%nIncludes:%n- Gmail for JAWS (Improved Native Reader, Outlook-style navigation, headers, reply, search, Safe Practice training)%n- Google Calendar for JAWS (Event Details reader, Outlook-style editor, schedule navigation, Safe Practice training)%n- Google Contacts for JAWS (dedicated Contact Details reader, contact editor, search, views and labels)%n- Built-in Help Center (Alt+Shift+F1) with native Check for Updates%n%nExisting user JAWS scripts are backed up automatically for exact restoration on uninstall.
FinishedLabelNoIcons=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Alt+Shift+F1 inside Gmail, Calendar, or Contacts anytime for the Help Center or to Check for Updates.
FinishedLabel=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Alt+Shift+F1 inside Gmail, Calendar, or Contacts anytime for the Help Center or to Check for Updates.

[Components]
Name: "gmail"; Description: "Gmail for JAWS (mail.google.com)"; Types: full compact custom
Name: "calendar"; Description: "Google Calendar for JAWS (calendar.google.com)"; Types: full compact custom
Name: "contacts"; Description: "Google Contacts for JAWS (contacts.google.com)"; Types: full compact custom
Name: "webshortcuts"; Description: "Start Menu web shortcuts for Gmail, Google Calendar, and Google Contacts"; Types: full custom

[Tasks]
Name: "desktopicon"; Description: "Create Desktop web shortcuts for Gmail, Calendar, and Contacts"; Components: webshortcuts; Flags: unchecked

[Files]
Source: "Prebuilt\JAWS-2026\*"; DestDir: "{app}\Prebuilt\JAWS-2026"; Flags: ignoreversion recursesubdirs createallsubdirs skipifsourcedoesntexist
Source: "Prebuilt\JAWS-2027\*"; DestDir: "{app}\Prebuilt\JAWS-2027"; Flags: ignoreversion recursesubdirs createallsubdirs skipifsourcedoesntexist
Source: "..\SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\CALENDAR_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: calendar
Source: "..\CONTACTS_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: contacts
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
Name: "{group}\Open Gmail"; Filename: "https://mail.google.com"; Components: webshortcuts
Name: "{group}\Open Google Calendar"; Filename: "https://calendar.google.com"; Components: webshortcuts
Name: "{group}\Open Google Contacts"; Filename: "https://contacts.google.com"; Components: webshortcuts
Name: "{userdesktop}\Gmail"; Filename: "https://mail.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Calendar"; Filename: "https://calendar.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{userdesktop}\Google Contacts"; Filename: "https://contacts.google.com"; Components: webshortcuts; Tasks: desktopicon
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"

[UninstallDelete]
Type: files; Name: "{app}\InstalledVersion.txt"

[Run]
Filename: "{app}\docs\USER_GUIDE.html"; Description: "Open Google Workspace for JAWS User Guide"; Flags: postinstall shellexec skipifsilent unchecked
Filename: "{app}\SHORTCUTS.txt"; Description: "View Gmail Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: gmail
Filename: "{app}\CALENDAR_SHORTCUTS.txt"; Description: "View Google Calendar Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: calendar
Filename: "{app}\CONTACTS_SHORTCUTS.txt"; Description: "View Google Contacts Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: contacts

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
  Result := WizardIsComponentSelected('gmail') or WizardIsComponentSelected('calendar') or WizardIsComponentSelected('contacts');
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
          if not FileCopy(DstFile, BakFile, False) then
            RaiseException('Could not back up ' + DstFile);
        end
        else
        begin
          SaveStringToFile(FlagFile, 'absent', False);
        end;
      end;
      if not FileCopy(SrcFile, DstFile, False) then
        RaiseException('Could not install ' + DstFile);
    end;
  end;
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
      if not FileCopy(BakFile, DstFile, False) then Ok := False
      else DeleteFile(BakFile);
    end
    else if FileExists(FlagFile) then
    begin
      if FileExists(DstFile) and (not DeleteFile(DstFile)) then Ok := False;
      DeleteFile(FlagFile);
    end;
  end;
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
  if CurStep = ssInstall then PreviousPairs := ReadPairs();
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
      RestorePairs('Gmail', Pairs, Failed);
      RestorePairs('Calendar', Pairs, Failed);
      RestorePairs('Contacts', Pairs, Failed);
      if Failed = '' then DeleteFile(PairManifest())
      else SaveStringToFile(PairManifest(), Failed, False);
    end;
  end;
end;
