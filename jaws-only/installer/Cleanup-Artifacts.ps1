param()

$ErrorActionPreference = 'Stop'
$jawsOnlyDir = Split-Path -Parent $PSScriptRoot
$rootDir = Split-Path -Parent $jawsOnlyDir
$gitIgnore = "$rootDir\.gitignore"
Write-Output "Cleaning up build artifacts..."
if (Test-Path -Path $gitIgnore) {
    $ignorePatterns = Get-Content -Path $gitIgnore | Where-Object { $_ -and ($_ -notmatch '^\s*#!') } |sort-object
    Write-Output "Processing $($ignorePatterns.Count) ignore patterns from .gitignore"
    foreach ($pattern in $ignorePatterns) {
        if ($pattern.Contains('*.')) {
            switch ($pattern) {
                '*.log' { 
                    Write-Output "Searching the entire repository for log files ($pattern)" 
                    $notFoundMessage = "No log files found"
                    $fileType = "log file"
                }
                '*.ini' { 
                    Write-Output "Searching the entire repository for JAWS initialization files ($pattern)" 
                    $notFoundMessage = "No JAWS initialization files found"
                    $fileType = "JAWS initialization file"
                } 
                '*.jsb' { 
                    Write-Output "Searching the entire repository for JAWS compiled scripts ($pattern)" 
                    $notFoundMessage = "No JAWS compiled scripts found"
                    $fileType = "compiled JAWS script"
                }
                default { 
                    Write-Output "Searching the entire repository for files matching pattern ($pattern)" 
                    $notFoundMessage = "No files found matching pattern ($pattern)"
                    $fileType = "file"
                }        
            }
            $Files = @(Get-ChildItem "$rootDir\$pattern" -Recurse | Select-Object -ExpandProperty FullName)
            if ($Files.Count -gt 0) {
                Write-Output "Found $($Files.Count) $(if ($Files.Count -eq 1) { $fileType } else { $fileType + 's' })"                                          
                foreach ($file in $Files) {
                    if (Test-Path -Path $file) {
                        Remove-Item -Path $file -Recurse -Force
                        Write-Output "Removed: $file"
                    }
                    else {
                        Write-Output "$file does not exist"
                    }
                }                       
            }
            else {
                Write-Output $notFoundMessage
            }
        }
        else {
            $fullPath = if ($pattern.Contains($(Split-Path -Leaf $jawsOnlyDir))) { $pattern } else { Join-Path $jawsOnlyDir $pattern }                                      
            $folderToDelete = Join-Path $rootDir $pattern
            switch ($pattern) {
                'jaws-only/dist/' { 
                    Write-Output "Looking for JAWS compiled installer directory" 
                    $notFoundMessage = "No JAWS compiled installer directory found"
                }
                'jaws-only/build/' { 
                    Write-Output "Looking for JAWS build directory" 
                    $notFoundMessage = "No JAWS build directory found"
                }
                'jaws-only/installer/Prebuilt/' { 
                    Write-Output "Looking for JAWS prebuilt installer directory" 
                    $notFoundMessage = "No JAWS prebuilt installer directory found"
                }       
                default { 
                    Write-Output "Looking for directory matching pattern ($pattern)" 
                    $notFoundMessage = "No directory found matching pattern ($pattern)"
                }
            }
            if (Test-Path -Path $folderToDelete) {
                Write-Output "Found: $fullPath"
                Remove-Item -Path $folderToDelete -Recurse -Force
                Write-Output "Removed: $fullPath"
            }
            else {
                Write-Output $notFoundMessage
            }
        }
    }
}                                       