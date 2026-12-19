; Google Workspace for JAWS 2.0.0 - Accessible Inno Setup 6 Installer (JAWS 2024-2027)
; Installs Gmail for JAWS, Google Calendar for JAWS, offline documentation, and the Ctrl+Alt+G Google Workspace Launcher.
#define MyAppName "Google Workspace for JAWS"
#define MyAppVersion "2.0.0"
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
WelcomeLabel2=This will install [name/ver]. Release acceptance targets JAWS 2027 English with Google Chrome. Other versions and browsers require separate validation.%n%nIncludes:%n- Gmail for JAWS (native message reader, Outlook-style navigation, headers, reply and search)%n- Google Calendar for JAWS (appointment details, Outlook-style editor, schedule navigation)%n- Google Contacts for JAWS (dedicated Contact Details reader, contact editor, search and labels)%n- Google Workspace Launcher (press Ctrl+Alt+G for Mail, Calendar, Contacts and other Workspace apps)%n%nExisting user JAWS scripts are backed up for restoration.
FinishedLabelNoIcons=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Ctrl+Alt+G anytime to launch Gmail or Google Calendar in your default browser.
FinishedLabel=Setup has finished installing [name] on your computer.%n%nPlease restart JAWS to activate the scripts. Make sure Keyboard Shortcuts are turned ON in Gmail Settings and Google Calendar Settings.%n%nPress Ctrl+Alt+G anytime to launch Gmail or Google Calendar in your default browser.

[Components]
Name: "gmail"; Description: "Gmail for JAWS (mail.google.com)"; Types: full compact custom
Name: "calendar"; Description: "Google Calendar for JAWS (calendar.google.com)"; Types: full compact custom
Name: "contacts"; Description: "Google Contacts for JAWS (contacts.google.com)"; Types: full compact custom
Name: "launcher"; Description: "Google Workspace Launcher (Ctrl+Alt+G Mail, Calendar & Contacts chooser)"; Types: full compact custom

[Tasks]
Name: "desktopicon"; Description: "Create a Desktop shortcut for Google Workspace Launcher"; Components: launcher

[Registry]
Root: HKCU; Subkey: "Software\Microsoft\Windows\CurrentVersion\Run"; ValueType: string; ValueName: "GoogleWorkspaceForJAWSLauncher"; ValueData: """{sys}\WindowsPowerShell\v1.0\powershell.exe"" -NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File ""{app}\GoogleWorkspaceLauncher.ps1"" -Listen"; Flags: uninsdeletevalue; Components: launcher

[Files]
Source: "..\GmailCompat.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailStandalone.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailActions.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailList.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailReaderRv.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailHelp.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailLearn.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GfjRvShared.jss"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\ResultsViewer.jkm"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailStandalone.jkm"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\GmailConfirmSend.ps1"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail
Source: "..\calendar\GcalCore.jss"; DestDir: "{app}\calendar"; Flags: ignoreversion; Components: calendar
Source: "..\calendar\GcalActions.jss"; DestDir: "{app}\calendar"; Flags: ignoreversion; Components: calendar
Source: "..\calendar\GcalHelp.jss"; DestDir: "{app}\calendar"; Flags: ignoreversion; Components: calendar
Source: "..\calendar\GcalLearn.jss"; DestDir: "{app}\calendar"; Flags: ignoreversion; Components: calendar
Source: "..\calendar\calendar.google.com.jkm"; DestDir: "{app}\calendar"; Flags: ignoreversion; Components: calendar
Source: "..\CALENDAR_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: calendar
Source: "..\contacts\GconCore.jss"; DestDir: "{app}\contacts"; Flags: ignoreversion; Components: contacts
Source: "..\contacts\GconActions.jss"; DestDir: "{app}\contacts"; Flags: ignoreversion; Components: contacts
Source: "..\contacts\GconHelp.jss"; DestDir: "{app}\contacts"; Flags: ignoreversion; Components: contacts
Source: "..\contacts\GconLearn.jss"; DestDir: "{app}\contacts"; Flags: ignoreversion; Components: contacts
Source: "..\contacts\contacts.google.com.jkm"; DestDir: "{app}\contacts"; Flags: ignoreversion; Components: contacts
Source: "..\CONTACTS_SHORTCUTS.txt"; DestDir: "{app}"; Flags: ignoreversion; Components: contacts
Source: "..\Manage-GmailStandalone.ps1"; DestDir: "{app}"; Flags: ignoreversion; Components: gmail or calendar or contacts
Source: "..\launcher\GoogleWorkspaceLauncher.ps1"; DestDir: "{app}"; Flags: ignoreversion; Components: launcher
Source: "..\README.md"; DestDir: "{app}"; Flags: ignoreversion
Source: "..\docs\USER_GUIDE.html"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\docs\QUICK_START.txt"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\docs\commands.json"; DestDir: "{app}\docs"; Flags: ignoreversion

[Icons]
; Invoke Microsoft-signed powershell.exe (runminimized + hidden) to avoid unsigned-EXE AV false positives.
; Global Ctrl+Alt+G is owned directly by GoogleWorkspaceLauncher.ps1 -Listen via Win32 RegisterHotKey (zero Explorer .lnk lag).
Name: "{userdesktop}\Google Workspace Launcher"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File ""{app}\GoogleWorkspaceLauncher.ps1"""; WorkingDir: "{app}"; Comment: "Open Gmail or Google Calendar in your default browser (Ctrl+Alt+G)"; Flags: runminimized; Components: launcher; Tasks: desktopicon
Name: "{group}\Google Workspace Launcher"; Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File ""{app}\GoogleWorkspaceLauncher.ps1"""; WorkingDir: "{app}"; Comment: "Open Gmail or Google Calendar in your default browser (Ctrl+Alt+G)"; Flags: runminimized; Components: launcher
Name: "{group}\Google Workspace for JAWS User Guide"; Filename: "{app}\docs\USER_GUIDE.html"
Name: "{group}\Quick-Start Guide"; Filename: "{app}\docs\QUICK_START.txt"
Name: "{group}\Gmail Shortcuts Guide"; Filename: "{app}\SHORTCUTS.txt"; Components: gmail
Name: "{group}\Google Calendar Shortcuts Guide"; Filename: "{app}\CALENDAR_SHORTCUTS.txt"; Components: calendar
Name: "{group}\Google Contacts Shortcuts Guide"; Filename: "{app}\CONTACTS_SHORTCUTS.txt"; Components: contacts
Name: "{group}\Uninstall {#MyAppName}"; Filename: "{uninstallexe}"

[Run]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File ""{app}\GoogleWorkspaceLauncher.ps1"" -Listen"; Flags: nowait runhidden; Components: launcher
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -STA -File ""{app}\GoogleWorkspaceLauncher.ps1"""; Description: "Open Google Workspace Launcher now"; Flags: postinstall nowait runhidden skipifsilent unchecked; Components: launcher
Filename: "{app}\docs\USER_GUIDE.html"; Description: "Open Google Workspace for JAWS User Guide"; Flags: postinstall shellexec skipifsilent unchecked
Filename: "{app}\SHORTCUTS.txt"; Description: "View Gmail Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: gmail
Filename: "{app}\CALENDAR_SHORTCUTS.txt"; Description: "View Google Calendar Keyboard Shortcuts Guide"; Flags: postinstall shellexec skipifsilent unchecked; Components: calendar

[Code]
var
  JawsPage: TInputOptionWizardPage;
  DetectedVersions: array of String;
  DetectedCount: Integer;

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
        'Install JAWS 2024 through 2027 first, or uncheck Gmail, Google Calendar and Google Contacts to install only the Google Workspace Launcher.',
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
  if WizardIsComponentSelected('launcher') then
    S := S + Space + 'Google Workspace Launcher (Ctrl+Alt+G)' + NewLine;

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
    S := S + NewLine + 'Backups & uninstall receipts:' + NewLine + Space + ExpandConstant('{localappdata}\GmailForJAWS\Standalone');
  Result := S;
end;

procedure CurStepChanged(CurStep: TSetupStep);
var
  I, ResultCode: Integer;
  SelectedCsv, RestoreCsv, ComponentArg, PsExe, ScriptPath, LogPath, CmdParams, LogText: String;
  PreviousVersions: AnsiString;
  LogLines: TArrayOfString;
begin
  if (CurStep = ssPostInstall) and NeedsJawsScripts() then
  begin
    SelectedCsv := '';
    for I := 0 to DetectedCount - 1 do
    begin
      if JawsPage.Values[I] then
      begin
        if SelectedCsv <> '' then SelectedCsv := SelectedCsv + ',';
        SelectedCsv := SelectedCsv + DetectedVersions[I];
      end;
    end;
    if SelectedCsv = '' then Exit;

    ComponentArg := '';
    if WizardIsComponentSelected('gmail') then
      ComponentArg := ComponentArg + 'Gmail,';
    if WizardIsComponentSelected('calendar') then
      ComponentArg := ComponentArg + 'Calendar,';
    if WizardIsComponentSelected('contacts') then
      ComponentArg := ComponentArg + 'Contacts,';
    Delete(ComponentArg, Length(ComponentArg), 1);

    PsExe := ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe');
    ScriptPath := ExpandConstant('{app}\Manage-GmailStandalone.ps1');
    LogPath := ExpandConstant('{localappdata}\GoogleWorkspaceForJAWS\install.log');
    ForceDirectories(ExtractFileDir(LogPath));
    CmdParams :=
      '-NoProfile -ExecutionPolicy Bypass -Command "try { & { foreach ($component in (''' + ComponentArg + ''' -split '','')) { & ''' + ScriptPath +
      ''' -Mode InstallOrUpdate -Component $component -JawsVersion ''' + SelectedCsv +
      ''' -IncludeResultsViewer -Force } } *>&1 | Out-File -FilePath ''' + LogPath + ''' -Encoding UTF8; exit 0 } catch { ($_ | Out-String) | Out-File -FilePath ''' +
      LogPath + ''' -Append -Encoding UTF8; exit 1 }"';

    { Keep versions installed by earlier upgrades of this Setup, while the current
      install command still touches only the versions checked in this run. }
    RestoreCsv := SelectedCsv;
    if LoadStringFromFile(ExpandConstant('{app}\InstalledJawsVersions.txt'), PreviousVersions) then
    begin
      if (Pos('2024', String(PreviousVersions)) > 0) and (Pos('2024', RestoreCsv) = 0) then
        RestoreCsv := RestoreCsv + ',2024';
      if (Pos('2025', String(PreviousVersions)) > 0) and (Pos('2025', RestoreCsv) = 0) then
        RestoreCsv := RestoreCsv + ',2025';
      if (Pos('2026', String(PreviousVersions)) > 0) and (Pos('2026', RestoreCsv) = 0) then
        RestoreCsv := RestoreCsv + ',2026';
      if (Pos('2027', String(PreviousVersions)) > 0) and (Pos('2027', RestoreCsv) = 0) then
        RestoreCsv := RestoreCsv + ',2027';
    end;
    if not SaveStringToFile(ExpandConstant('{app}\InstalledJawsVersions.txt'), RestoreCsv, False) then
    begin
      MsgBox('Could not record the selected JAWS versions for exact rollback.', mbError, MB_OK);
      Abort;
    end;

    if (not Exec(PsExe, CmdParams, ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode)) or (ResultCode <> 0) then
    begin
      LogText := '';
      if FileExists(LogPath) and LoadStringsFromFile(LogPath, LogLines) then
      begin
        for I := 0 to GetArrayLength(LogLines) - 1 do
          LogText := LogText + LogLines[I] + #13#10;
      end;
      MsgBox(
        'Google Workspace for JAWS could not compile or install scripts for all selected JAWS versions.' + #13#10 + #13#10 +
        'Details (saved to ' + LogPath + '):' + #13#10 + LogText,
        mbError, MB_OK);
      Abort;
    end;
  end;
end;

procedure CurUninstallStepChanged(CurUninstallStep: TUninstallStep);
var
  ResultCode: Integer;
  PsExe, ScriptPath, LauncherPath, LogPath, CmdParams, ComponentArg, VersionArg: String;
  VersionManifest: AnsiString;
begin
  if CurUninstallStep = usUninstall then
  begin
    PsExe := ExpandConstant('{sys}\WindowsPowerShell\v1.0\powershell.exe');
    LauncherPath := ExpandConstant('{app}\GoogleWorkspaceLauncher.ps1');
    if FileExists(LauncherPath) then
    begin
      Exec(PsExe, '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + LauncherPath + '" -StopListener', ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode);
    end;
    ScriptPath := ExpandConstant('{app}\Manage-GmailStandalone.ps1');
    ComponentArg := '';
    if FileExists(ExpandConstant('{app}\GmailStandalone.jss')) then
      ComponentArg := ComponentArg + 'Gmail,';
    if FileExists(ExpandConstant('{app}\calendar\GcalCore.jss')) then
      ComponentArg := ComponentArg + 'Calendar,';
    if FileExists(ExpandConstant('{app}\contacts\GconCore.jss')) then
      ComponentArg := ComponentArg + 'Contacts,';
    if FileExists(ScriptPath) and (ComponentArg <> '') then
    begin
      Delete(ComponentArg, Length(ComponentArg), 1);
      LogPath := ExpandConstant('{localappdata}\GoogleWorkspaceForJAWS\uninstall.log');
      ForceDirectories(ExtractFileDir(LogPath));
      if LoadStringFromFile(ExpandConstant('{app}\InstalledJawsVersions.txt'), VersionManifest) and
        (Trim(String(VersionManifest)) <> '') then
        VersionArg := '-JawsVersion ''' + String(VersionManifest) + ''''
      else
        VersionArg := '-All';
      CmdParams :=
        '-NoProfile -ExecutionPolicy Bypass -Command "try { & { foreach ($component in (''' + ComponentArg + ''' -split '','')) { & ''' + ScriptPath +
        ''' -Mode Restore -Component $component ' + VersionArg + ' -Force } } *>&1 | Out-File -FilePath ''' + LogPath + ''' -Encoding UTF8; exit 0 } catch { ($_ | Out-String) | Out-File -FilePath ''' +
        LogPath + ''' -Append -Encoding UTF8; exit 1 }"';
      Exec(PsExe, CmdParams, ExpandConstant('{app}'), SW_HIDE, ewWaitUntilTerminated, ResultCode);
    end;
  end;
end;
