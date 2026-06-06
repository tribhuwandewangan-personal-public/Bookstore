param (
    [Parameter(Mandatory=$true)]
    [string]$Name,

    [Parameter(Mandatory=$false)]
    [string]$Plural
)

# Helpers for case conversion
function To-TitleCase {
    param([string]$InputString)
    return (Get-Culture).TextInfo.ToTitleCase($InputString.ToLower())
}

# Defaults
if (-not $Plural) { $Plural = $Name + "s" }

$ClassName = To-TitleCase $Name
$PluralTitle = To-TitleCase $Plural
$Title = To-TitleCase $Name

$FeaturePath = "src/app/features/$Name"
$ListPath = "$FeaturePath/$Name-list"
$DetailPath = "$FeaturePath/$Name-detail"

# Create Directories
New-Item -ItemType Directory -Path $ListPath, $DetailPath -Force

# Template Replacements
$Replacements = @{
    "{{name}}" = $Name;
    "{{className}}" = $ClassName;
    "{{plural}}" = $Plural;
    "{{title}}" = $Title;
    "{{pluralTitle}}" = $PluralTitle;
}

function Apply-Template {
    param([string]$TemplatePath, [string]$OutputPath)
    $Content = Get-Content $TemplatePath -Raw
    foreach ($Key in $Replacements.Keys) {
        $Content = $Content.Replace($Key, $Replacements[$Key])
    }
    Set-Content -Path $OutputPath -Value $Content
}

# Apply Templates
Write-Host "Generating List Component..."
Apply-Template "scripts/templates/list/list.component.ts.template" "$ListPath/$Name-list.component.ts"
Apply-Template "scripts/templates/list/list.component.html.template" "$ListPath/$Name-list.component.html"

Write-Host "Generating Detail Component..."
Apply-Template "scripts/templates/detail/detail.component.ts.template" "$DetailPath/$Name-detail.component.ts"
Apply-Template "scripts/templates/detail/detail.component.html.template" "$DetailPath/$Name-detail.component.html"

Write-Host "Scaffolding complete for feature: $Name"
Write-Host "Don't forget to:"
Write-Host "1. Create src/app/core/models/$Name.model.ts"
Write-Host "2. Add routes to src/app/app.routes.ts"
