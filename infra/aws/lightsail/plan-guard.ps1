function Assert-WebDeploymentPlan {
    param([object[]]$Changes)
    foreach ($resource in $Changes) {
        $actions = @($resource.change.actions)
        if ($actions -notcontains 'delete') { continue }
        # Provider 6.74 replaces immutable deployment versions. Its Delete is a
        # state-only no-op; the Container Service and public endpoint remain.
        $versionReplacement = (
            $resource.address -eq 'aws_lightsail_container_service_deployment_version.web[0]' -and
            $actions.Count -eq 2 -and $actions -contains 'create' -and
            $resource.change.before.service_name -eq 'mobywatelai-web' -and
            $resource.change.after.service_name -eq 'mobywatelai-web'
        )
        if (-not $versionReplacement) { throw 'Deploy/update refuses deletion or replacement of the service or other infrastructure. The service URL must remain stable.' }
    }
}
