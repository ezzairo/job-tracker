<?php

namespace App\Http\Controllers;

use App\Http\Requests\SaveApplicationRequest;
use App\Http\Resources\ApplicationResource;
use App\Models\JobApplication;
use Illuminate\Http\Response;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ApplicationController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return ApplicationResource::collection(JobApplication::orderByDesc('updated_at')->orderByDesc('id')->get());
    }

    public function store(SaveApplicationRequest $request): ApplicationResource
    {
        return new ApplicationResource(JobApplication::create($request->validated()));
    }

    public function show(JobApplication $application): ApplicationResource
    {
        return new ApplicationResource($application);
    }

    public function update(SaveApplicationRequest $request, JobApplication $application): ApplicationResource
    {
        $application->update($request->validated());

        return new ApplicationResource($application->refresh());
    }

    public function destroy(JobApplication $application): Response
    {
        $application->delete();

        return response()->noContent();
    }
}
